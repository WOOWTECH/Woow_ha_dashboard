"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Connection } from "home-assistant-js-websocket";
import type { HassEntity } from "@/types/ha";

export type TodoItemStatus = "needs_action" | "completed";

export interface TodoItem {
  uid: string;
  summary: string;
  status: TodoItemStatus;
  due?: string;
  description?: string;
}

interface TodoItemsResponse {
  items: TodoItem[];
}

/**
 * Hook to manage todo items for a specific entity
 */
export function useTodoItems(connection: Connection | null, entityId: string) {
  const [items, setItems] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch items
  const fetchItems = useCallback(async () => {
    if (!connection || !entityId) {
      setItems([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await connection.sendMessagePromise<TodoItemsResponse>({
        type: "todo/item/list",
        entity_id: entityId,
      });

      setItems(response?.items || []);
    } catch (err) {
      console.error("Failed to fetch todo items:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch items");
    } finally {
      setLoading(false);
    }
  }, [connection, entityId]);

  // Helper to call Home Assistant services
  const callService = useCallback(
    async (domain: string, service: string, serviceData: Record<string, unknown>) => {
      if (!connection) throw new Error("No connection");

      await connection.sendMessagePromise({
        type: "call_service",
        domain,
        service,
        service_data: serviceData,
      });
    },
    [connection]
  );

  // Add item
  const addItem = useCallback(
    async (summary: string, due?: string) => {
      if (!connection || !entityId) return;

      // Optimistic update
      const tempItem: TodoItem = {
        uid: `temp-${Date.now()}`,
        summary,
        status: "needs_action",
        due,
      };
      setItems((prev) => [tempItem, ...prev]);

      try {
        await callService("todo", "add_item", {
          entity_id: entityId,
          item: summary,
          ...(due && { due_date: due }),
        });

        // Refetch to get real UID
        await fetchItems();
      } catch (err) {
        // Rollback
        setItems((prev) => prev.filter((item) => item.uid !== tempItem.uid));
        console.error("Failed to add todo item:", err);
        throw err;
      }
    },
    [connection, entityId, fetchItems, callService]
  );

  // Update item
  const updateItem = useCallback(
    async (uid: string, updates: Partial<Pick<TodoItem, "summary" | "status" | "due">>) => {
      if (!connection || !entityId) return;

      // Store original for rollback
      const originalItems = [...items];

      // Optimistic update
      setItems((prev) =>
        prev.map((item) =>
          item.uid === uid ? { ...item, ...updates } : item
        )
      );

      try {
        // Build service data for todo.update_item
        const serviceData: Record<string, unknown> = {
          entity_id: entityId,
          item: uid,
        };

        if (updates.summary !== undefined) {
          serviceData.rename = updates.summary;
        }
        if (updates.status !== undefined) {
          serviceData.status = updates.status;
        }
        if (updates.due !== undefined) {
          serviceData.due_date = updates.due;
        }

        await callService("todo", "update_item", serviceData);
      } catch (err) {
        // Rollback
        setItems(originalItems);
        const errorMsg = err instanceof Error ? err.message : JSON.stringify(err);
        console.error("Failed to update todo item:", errorMsg);
        throw err;
      }
    },
    [connection, entityId, items, callService]
  );

  // Remove item
  const removeItem = useCallback(
    async (uid: string) => {
      if (!connection || !entityId) return;

      // Store original for rollback
      const originalItems = [...items];

      // Optimistic update
      setItems((prev) => prev.filter((item) => item.uid !== uid));

      try {
        await callService("todo", "remove_item", {
          entity_id: entityId,
          item: uid,
        });
      } catch (err) {
        // Rollback
        setItems(originalItems);
        const errorMsg = err instanceof Error ? err.message : JSON.stringify(err);
        console.error("Failed to remove todo item:", errorMsg);
        throw err;
      }
    },
    [connection, entityId, items, callService]
  );

  // Toggle completion
  const toggleComplete = useCallback(
    async (uid: string) => {
      const item = items.find((i) => i.uid === uid);
      if (!item) return;

      const newStatus: TodoItemStatus =
        item.status === "completed" ? "needs_action" : "completed";

      await updateItem(uid, { status: newStatus });
    },
    [items, updateItem]
  );

  // Initial fetch
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Sort items: incomplete first (by due date), then completed
  const sortedItems = useMemo(() => {
    const incomplete = items.filter((item) => item.status === "needs_action");
    const completed = items.filter((item) => item.status === "completed");

    // Sort incomplete by due date
    incomplete.sort((a, b) => {
      if (!a.due && !b.due) return 0;
      if (!a.due) return 1;
      if (!b.due) return -1;
      return new Date(a.due).getTime() - new Date(b.due).getTime();
    });

    return [...incomplete, ...completed];
  }, [items]);

  return {
    items: sortedItems,
    loading,
    error,
    addItem,
    updateItem,
    removeItem,
    toggleComplete,
    refetch: fetchItems,
  };
}

/**
 * Hook to get available todo entities
 */
export function useTodoEntities(entities: Record<string, HassEntity>) {
  return useMemo(() => {
    return Object.values(entities)
      .filter((entity) => entity.entity_id.startsWith("todo."))
      .map((entity) => ({
        entityId: entity.entity_id,
        name: entity.attributes.friendly_name || entity.entity_id.replace("todo.", "").replace(/_/g, " "),
        state: entity.state,
        itemCount: typeof entity.state === "string" ? parseInt(entity.state, 10) || 0 : 0,
      }));
  }, [entities]);
}

/**
 * Get due date status for styling
 */
export function getDueDateStatus(due: string | undefined): "overdue" | "today" | "upcoming" | "none" {
  if (!due) return "none";

  const dueDate = new Date(due);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dueDay = new Date(dueDate);
  dueDay.setHours(0, 0, 0, 0);

  if (dueDay < today) return "overdue";
  if (dueDay.getTime() === today.getTime()) return "today";
  return "upcoming";
}

/**
 * Format due date for display
 */
export function formatDueDate(due: string | undefined): string {
  if (!due) return "";

  const dueDate = new Date(due);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dueDay = new Date(dueDate);
  dueDay.setHours(0, 0, 0, 0);

  if (dueDay.getTime() === today.getTime()) return "Today";
  if (dueDay.getTime() === tomorrow.getTime()) return "Tomorrow";

  const diff = Math.ceil((dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return `${Math.abs(diff)} days overdue`;
  if (diff <= 7) return `In ${diff} days`;

  return dueDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

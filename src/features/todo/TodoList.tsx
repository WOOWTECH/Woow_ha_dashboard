"use client";

import React from "react";
import type { Connection } from "home-assistant-js-websocket";
import { useTodoItems } from "./useTodoItems";
import { TodoItem } from "./TodoItem";
import { AddTodoForm } from "./AddTodoForm";
import { Loader2 } from "lucide-react";

interface TodoListProps {
  entityId: string;
  connection: Connection | null;
}

export function TodoList({ entityId, connection }: TodoListProps) {
  const {
    items,
    loading,
    error,
    addItem,
    updateItem,
    removeItem,
    toggleComplete,
  } = useTodoItems(connection, entityId);

  if (loading && items.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 text-text-secondary animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-sm text-red-500">
        Failed to load items: {error}
      </div>
    );
  }

  return (
    <div>
      {/* Add Item Form */}
      <AddTodoForm onAdd={addItem} />

      {/* Items List */}
      <div className="divide-y divide-border">
        {items.length === 0 ? (
          <div className="p-4 text-sm text-text-secondary text-center">
            No items yet. Add one above!
          </div>
        ) : (
          items.map((item, index) => (
            <TodoItem
              key={`${item.uid}-${index}`}
              item={item}
              onToggle={() => toggleComplete(item.uid)}
              onUpdate={(updates) => updateItem(item.uid, updates)}
              onRemove={() => removeItem(item.uid)}
            />
          ))
        )}
      </div>
    </div>
  );
}

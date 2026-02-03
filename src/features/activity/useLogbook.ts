"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import type { Connection } from "home-assistant-js-websocket";

export interface LogbookEntry {
  when: string;
  name: string;
  message?: string;
  entity_id?: string;
  domain?: string;
  state?: string;
  context_id?: string;
  context_user_id?: string;
  context_entity_id?: string;
  context_entity_id_name?: string;
  context_event_type?: string;
  icon?: string;
}

interface UseLogbookResult {
  entries: LogbookEntry[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const MAX_ENTRIES = 1000;

export function useLogbook(
  connection: Connection | null,
  startDate: Date,
  endDate: Date,
  entityIds?: string[]
): UseLogbookResult {
  const [entries, setEntries] = useState<LogbookEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Stabilize references to avoid infinite loops
  const entityIdsKey = useMemo(() => entityIds?.join(",") ?? "", [entityIds]);
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();

  const fetchLogbook = useCallback(async () => {
    if (!connection) {
      setEntries([]);
      return;
    }

    // Cancel previous request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const ids = entityIdsKey ? entityIdsKey.split(",").filter(Boolean) : [];
      const message = {
        type: "logbook/get_events" as const,
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        ...(ids.length > 0 ? { entity_ids: ids } : {}),
      };

      const result = await connection.sendMessagePromise<LogbookEntry[]>(message);

      // Check if aborted
      if (abortRef.current?.signal.aborted) {
        return;
      }

      // Limit entries and sort by time descending (most recent first)
      const sortedEntries = (result || [])
        .sort((a, b) => new Date(b.when).getTime() - new Date(a.when).getTime())
        .slice(0, MAX_ENTRIES);

      setEntries(sortedEntries);
    } catch (err) {
      if (abortRef.current?.signal.aborted) {
        return;
      }
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch logbook";
      setError(errorMessage);
    } finally {
      if (!abortRef.current?.signal.aborted) {
        setLoading(false);
      }
    }
  }, [connection, entityIdsKey, startTime, endTime]);

  useEffect(() => {
    fetchLogbook();

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [fetchLogbook]);

  return { entries, loading, error, refetch: fetchLogbook };
}

// Format relative time
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) {
    return "Just now";
  } else if (diffMin < 60) {
    return `${diffMin}m ago`;
  } else if (diffHour < 24) {
    return `${diffHour}h ago`;
  } else if (diffDay < 7) {
    return `${diffDay}d ago`;
  } else {
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
}

// Format full timestamp
export function formatFullTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// Get domain from entity_id
export function getDomainFromEntityId(entityId?: string): string {
  if (!entityId) return "unknown";
  return entityId.split(".")[0];
}

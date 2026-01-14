"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import type { Connection } from "home-assistant-js-websocket";
import type { HistoryState } from "@/stores/types";

export type { HistoryState };

export interface EntityHistory {
  entityId: string;
  states: HistoryState[];
  error?: string;
}

interface UseMultiEntityHistoryResult {
  histories: EntityHistory[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useMultiEntityHistory(
  connection: Connection | null,
  entityIds: string[],
  startDate: Date,
  endDate: Date
): UseMultiEntityHistoryResult {
  const [histories, setHistories] = useState<EntityHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Stabilize references to avoid infinite loops
  const entityIdsKey = useMemo(() => entityIds.join(","), [entityIds]);
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();

  const fetchHistories = useCallback(async () => {
    const ids = entityIdsKey.split(",").filter(Boolean);
    if (!connection || ids.length === 0) {
      setHistories([]);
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
      // Fetch all histories in parallel
      const result = await connection.sendMessagePromise<Record<string, HistoryState[]>>({
        type: "history/history_during_period",
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        entity_ids: ids,
        minimal_response: false,
        significant_changes_only: true,
        no_attributes: true,
      });

      // Check if aborted
      if (abortRef.current?.signal.aborted) {
        return;
      }

      // Map results to EntityHistory array
      const entityHistories: EntityHistory[] = ids.map((entityId) => ({
        entityId,
        states: result[entityId] || [],
      }));

      setHistories(entityHistories);
    } catch (err) {
      if (abortRef.current?.signal.aborted) {
        return;
      }
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch history";
      setError(errorMessage);
    } finally {
      if (!abortRef.current?.signal.aborted) {
        setLoading(false);
      }
    }
  }, [connection, entityIdsKey, startTime, endTime]);

  useEffect(() => {
    fetchHistories();

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [fetchHistories]);

  return { histories, loading, error, refetch: fetchHistories };
}

// Helper to check if history data is numeric
export function isNumericHistory(states: HistoryState[]): boolean {
  if (states.length === 0) return false;

  // Check first few valid states
  let numericCount = 0;
  let checkedCount = 0;

  for (const state of states) {
    if (state.state === "unavailable" || state.state === "unknown") {
      continue;
    }

    const num = parseFloat(state.state);
    if (!isNaN(num) && isFinite(num)) {
      numericCount++;
    }
    checkedCount++;

    if (checkedCount >= 5) break;
  }

  return checkedCount > 0 && numericCount / checkedCount > 0.5;
}

// Helper to get chart data points from history
export interface ChartDataPoint {
  time: number;
  value: number;
  state: string;
}

export function toChartData(states: HistoryState[]): ChartDataPoint[] {
  return states
    .filter((s) => s.state !== "unavailable" && s.state !== "unknown")
    .map((s) => ({
      time: new Date(s.last_changed).getTime(),
      value: parseFloat(s.state) || 0,
      state: s.state,
    }))
    .sort((a, b) => a.time - b.time);
}

// Downsample for performance
export function downsample(data: ChartDataPoint[], maxPoints: number): ChartDataPoint[] {
  if (data.length <= maxPoints) return data;

  const bucketSize = Math.ceil(data.length / maxPoints);
  const result: ChartDataPoint[] = [];

  for (let i = 0; i < data.length; i += bucketSize) {
    const bucket = data.slice(i, i + bucketSize);
    const avgValue = bucket.reduce((sum, p) => sum + p.value, 0) / bucket.length;
    const midIndex = Math.floor(bucket.length / 2);
    result.push({
      time: bucket[midIndex].time,
      value: avgValue,
      state: bucket[midIndex].state,
    });
  }

  return result;
}

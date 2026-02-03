"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import type { Connection } from "home-assistant-js-websocket";

// ============================================================================
// Types
// ============================================================================

/**
 * Raw history state from Home Assistant
 * Note: timestamps can be ISO strings or Unix timestamps depending on HA version
 */
interface HAHistoryState {
  /** Timestamp - ISO string or Unix timestamp (seconds) */
  last_changed: string | number;
  /** Timestamp - ISO string or Unix timestamp (seconds) */
  last_updated: string | number;
  /** Entity state value */
  state: string;
  /** Entity attributes at this point */
  attributes?: Record<string, unknown>;
  /** Short keys format: lc = last_changed, lu = last_updated, s = state */
  lc?: number;
  lu?: number;
  s?: string;
}

/**
 * Transformed data point for Recharts
 */
export interface HistoryDataPoint {
  /** Unix timestamp in milliseconds */
  timestamp: number;
  /** Numeric value (for sensors) or 1/0 (for binary states) */
  value: number | null;
  /** Original state string */
  state: string;
  /** Formatted time for display */
  time: string;
}

/**
 * History data for a single entity
 */
export interface EntityHistory {
  /** Entity ID */
  entity_id: string;
  /** Domain extracted from entity_id */
  domain: string;
  /** Transformed data points */
  data: HistoryDataPoint[];
  /** Unit of measurement (if applicable) */
  unit?: string;
  /** Friendly name */
  name?: string;
  /** Whether this is continuous (sensor) or discrete (binary) data */
  isContinuous: boolean;
}

/**
 * Hook result
 */
export interface UseHistoryResult {
  /** History data for requested entities */
  history: EntityHistory[];
  /** Loading state */
  loading: boolean;
  /** Error message if any */
  error: string | null;
  /** Refetch function */
  refetch: () => void;
}

/**
 * Time range preset options
 */
export type TimeRange = "1h" | "6h" | "24h" | "7d" | "30d";

// ============================================================================
// Cache
// ============================================================================

interface CacheEntry {
  data: EntityHistory[];
  timestamp: number;
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const cache = new Map<string, CacheEntry>();

function getCacheKey(entityIds: string[], startTime: number, endTime: number): string {
  return `${entityIds.sort().join(",")}:${startTime}:${endTime}`;
}

function getCachedData(key: string): EntityHistory[] | null {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data;
  }
  cache.delete(key);
  return null;
}

function setCacheData(key: string, data: EntityHistory[]): void {
  cache.set(key, { data, timestamp: Date.now() });

  // Clean up old cache entries
  if (cache.size > 100) {
    const now = Date.now();
    const keysToDelete: string[] = [];
    cache.forEach((v, k) => {
      if (now - v.timestamp > CACHE_TTL) {
        keysToDelete.push(k);
      }
    });
    keysToDelete.forEach((k) => cache.delete(k));
  }
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Get time range in milliseconds from preset
 */
export function getTimeRangeMs(range: TimeRange): number {
  switch (range) {
    case "1h":
      return 60 * 60 * 1000;
    case "6h":
      return 6 * 60 * 60 * 1000;
    case "24h":
      return 24 * 60 * 60 * 1000;
    case "7d":
      return 7 * 24 * 60 * 60 * 1000;
    case "30d":
      return 30 * 24 * 60 * 60 * 1000;
    default:
      return 24 * 60 * 60 * 1000;
  }
}

/**
 * Get start/end dates from time range preset
 */
export function getDateRangeFromPreset(range: TimeRange): { startDate: Date; endDate: Date } {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - getTimeRangeMs(range));
  return { startDate, endDate };
}

/**
 * Determine if entity has continuous (numeric) or discrete (binary) data
 */
function isContinuousDomain(domain: string): boolean {
  const continuousDomains = [
    "sensor",
    "number",
    "input_number",
    "counter",
  ];
  return continuousDomains.includes(domain);
}

/**
 * Parse state to numeric value
 */
function parseStateValue(state: string | undefined | null, domain: string): number | null {
  // Handle undefined/null/unavailable/unknown states
  if (!state || state === "unavailable" || state === "unknown") {
    return null;
  }

  // Binary states
  if (!isContinuousDomain(domain)) {
    const onStates = ["on", "open", "unlocked", "home", "playing", "active", "true"];
    const offStates = ["off", "closed", "locked", "away", "idle", "paused", "false"];
    const stateLower = state.toLowerCase();

    if (onStates.includes(stateLower)) return 1;
    if (offStates.includes(stateLower)) return 0;
    return null;
  }

  // Numeric states
  const num = parseFloat(state);
  return isNaN(num) ? null : num;
}

/**
 * Format timestamp for display
 */
function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Parse timestamp from various HA formats
 */
function parseTimestamp(ts: string | number | undefined): number {
  if (ts === undefined) return Date.now();
  if (typeof ts === "number") {
    // Unix timestamp - could be seconds or milliseconds
    // If < 1e12, it's seconds; otherwise milliseconds
    return ts < 1e12 ? ts * 1000 : ts;
  }
  // ISO string
  return new Date(ts).getTime();
}

/**
 * Transform HA history response to Recharts-compatible format
 */
function transformHistoryData(
  entityId: string,
  states: HAHistoryState[],
  entityName?: string,
  unit?: string
): EntityHistory {
  const domain = entityId.split(".")[0];
  const isContinuous = isContinuousDomain(domain);

  const data: HistoryDataPoint[] = states.map((s) => {
    // Handle both full format and minimal/short format
    const lastChanged = s.lc ?? s.last_changed;
    const stateValue = s.s ?? s.state;
    const timestamp = parseTimestamp(lastChanged);

    return {
      timestamp,
      value: parseStateValue(stateValue, domain),
      state: stateValue || "",
      time: formatTime(timestamp),
    };
  });

  // Sort by timestamp ascending
  data.sort((a, b) => a.timestamp - b.timestamp);

  return {
    entity_id: entityId,
    domain,
    data,
    unit,
    name: entityName,
    isContinuous,
  };
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook to fetch entity history from Home Assistant
 *
 * @param connection - Home Assistant WebSocket connection
 * @param entityIds - Single entity ID or array of entity IDs
 * @param startDate - Start of history period
 * @param endDate - End of history period
 * @param options - Additional options
 * @returns History data, loading state, error, and refetch function
 *
 * @example
 * ```tsx
 * const { history, loading, error } = useHistory(
 *   connection,
 *   "sensor.temperature",
 *   new Date(Date.now() - 24 * 60 * 60 * 1000),
 *   new Date()
 * );
 * ```
 */
export function useHistory(
  connection: Connection | null,
  entityIds: string | string[],
  startDate: Date,
  endDate: Date,
  options?: {
    /** Skip cache lookup */
    noCache?: boolean;
    /** Entity metadata for names/units */
    entityMeta?: Record<string, { name?: string; unit?: string }>;
  }
): UseHistoryResult {
  const [history, setHistory] = useState<EntityHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Normalize entityIds to array and stabilize reference
  const entityIdArray = useMemo(
    () => (Array.isArray(entityIds) ? entityIds : [entityIds]).filter(Boolean),
    [entityIds]
  );
  const entityIdsKey = useMemo(() => entityIdArray.join(","), [entityIdArray]);

  // Stabilize date references
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();

  const fetchHistory = useCallback(async () => {
    if (!connection || entityIdArray.length === 0) {
      setHistory([]);
      return;
    }

    // Check cache first
    const cacheKey = getCacheKey(entityIdArray, startTime, endTime);
    if (!options?.noCache) {
      const cached = getCachedData(cacheKey);
      if (cached) {
        setHistory(cached);
        return;
      }
    }

    // Cancel previous request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      // Build WebSocket message
      const message = {
        type: "history/history_during_period",
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        entity_ids: entityIdArray,
        minimal_response: false,
        significant_changes_only: false,
        no_attributes: true,
      };

      console.log("[History] Fetching history for:", entityIdArray, "from", new Date(startTime).toISOString(), "to", new Date(endTime).toISOString());

      // Send request - HA returns { entity_id: states[] } directly or may be wrapped in { states: {...} }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rawResult = await connection.sendMessagePromise<any>(message);

      console.log("[History] Raw result:", rawResult);

      // Check if aborted
      if (abortRef.current?.signal.aborted) {
        return;
      }

      // Handle both wrapped and unwrapped response formats
      // Some HA versions return { states: {...} }, others return {...} directly
      let result: Record<string, HAHistoryState[]> = {};
      if (rawResult) {
        if (typeof rawResult === "object" && "states" in rawResult && rawResult.states) {
          result = rawResult.states as Record<string, HAHistoryState[]>;
        } else if (typeof rawResult === "object") {
          result = rawResult as Record<string, HAHistoryState[]>;
        }
      }

      console.log("[History] Processed result:", result);

      // Transform results
      const historyData: EntityHistory[] = [];

      for (const entityId of entityIdArray) {
        const states = result[entityId] || [];
        console.log(`[History] Entity ${entityId}: ${states.length} states`);
        if (states.length > 0) {
          const meta = options?.entityMeta?.[entityId];
          historyData.push(
            transformHistoryData(entityId, states, meta?.name, meta?.unit)
          );
        }
      }

      setHistory(historyData);
      setCacheData(cacheKey, historyData);
    } catch (err) {
      console.error("[History] Error fetching history:", err);
      if (abortRef.current?.signal.aborted) {
        return;
      }
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch history";
      setError(errorMessage);
      setHistory([]);
    } finally {
      if (!abortRef.current?.signal.aborted) {
        setLoading(false);
      }
    }
  }, [connection, entityIdArray, entityIdsKey, startTime, endTime, options?.noCache, options?.entityMeta]);

  useEffect(() => {
    fetchHistory();

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [fetchHistory]);

  return { history, loading, error, refetch: fetchHistory };
}

/**
 * Convenience hook with time range preset
 *
 * @example
 * ```tsx
 * const { history, loading } = useHistoryWithRange(
 *   connection,
 *   "sensor.temperature",
 *   "24h"
 * );
 * ```
 */
export function useHistoryWithRange(
  connection: Connection | null,
  entityIds: string | string[],
  range: TimeRange,
  options?: {
    noCache?: boolean;
    entityMeta?: Record<string, { name?: string; unit?: string }>;
  }
): UseHistoryResult {
  const { startDate, endDate } = useMemo(() => getDateRangeFromPreset(range), [range]);
  return useHistory(connection, entityIds, startDate, endDate, options);
}

/**
 * Clear all cached history data
 */
export function clearHistoryCache(): void {
  cache.clear();
}

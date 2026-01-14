import { create } from "zustand";
import type { Connection } from "home-assistant-js-websocket";
import type { HistoryStore, HistoryState, HistoryCache } from "./types";

const DEFAULT_TIME_RANGE = 24; // hours
const DEFAULT_CACHE_MAX_AGE = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_SIZE = 50; // LRU eviction threshold

// Stable empty array to prevent infinite re-renders in selectors
const EMPTY_STATES: HistoryState[] = [];

export const useHistoryStore = create<HistoryStore>((set, get) => ({
  cache: new Map<string, HistoryCache>(),
  loading: new Set<string>(),
  errors: new Map<string, string>(),
  defaultTimeRange: DEFAULT_TIME_RANGE,
  cacheMaxAge: DEFAULT_CACHE_MAX_AGE,

  fetchHistory: async (conn: Connection, entityId: string, hours?: number) => {
    const state = get();
    const timeRange = hours ?? state.defaultTimeRange;

    // Check if we have valid cached data
    if (!state.isStale(entityId)) {
      const cached = state.cache.get(entityId);
      if (cached) {
        return cached.states;
      }
    }

    // Mark as loading
    set((s) => {
      const loading = new Set(s.loading);
      loading.add(entityId);
      return { loading };
    });

    try {
      const endTime = new Date();
      const startTime = new Date(endTime.getTime() - timeRange * 60 * 60 * 1000);

      const result = await conn.sendMessagePromise<Record<string, HistoryState[]>>({
        type: "history/history_during_period",
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        entity_ids: [entityId],
        minimal_response: false,
        significant_changes_only: true,
        no_attributes: true,
      });

      const states = result[entityId] || [];

      // Cache the result
      const cacheEntry: HistoryCache = {
        entityId,
        states,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        fetchedAt: Date.now(),
      };

      set((s) => {
        const cache = new Map(s.cache);
        const loading = new Set(s.loading);
        const errors = new Map(s.errors);

        // LRU eviction if cache is too large
        if (cache.size >= MAX_CACHE_SIZE) {
          // Find oldest entry
          let oldest: string | null = null;
          let oldestTime = Infinity;
          cache.forEach((entry, key) => {
            if (entry.fetchedAt < oldestTime) {
              oldestTime = entry.fetchedAt;
              oldest = key;
            }
          });
          if (oldest) {
            cache.delete(oldest);
          }
        }

        cache.set(entityId, cacheEntry);
        loading.delete(entityId);
        errors.delete(entityId);

        return { cache, loading, errors };
      });

      return states;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch history";

      set((s) => {
        const loading = new Set(s.loading);
        const errors = new Map(s.errors);

        loading.delete(entityId);
        errors.set(entityId, errorMessage);

        return { loading, errors };
      });

      throw error;
    }
  },

  clearCache: (entityId?: string) => {
    set((s) => {
      if (entityId) {
        const cache = new Map(s.cache);
        cache.delete(entityId);
        return { cache };
      }
      return { cache: new Map() };
    });
  },

  isStale: (entityId: string) => {
    const state = get();
    const cached = state.cache.get(entityId);

    if (!cached) {
      return true;
    }

    return Date.now() - cached.fetchedAt > state.cacheMaxAge;
  },

  reset: () => {
    set({
      cache: new Map(),
      loading: new Set(),
      errors: new Map(),
    });
  },
}));

// Selector hooks
export const useEntityHistory = (entityId: string) => {
  return useHistoryStore((state) => state.cache.get(entityId)?.states ?? EMPTY_STATES);
};

export const useHistoryLoading = (entityId: string) => {
  return useHistoryStore((state) => state.loading.has(entityId));
};

export const useHistoryError = (entityId: string) => {
  return useHistoryStore((state) => state.errors.get(entityId));
};

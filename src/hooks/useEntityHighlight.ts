"use client";

import { useState, useEffect, useRef } from "react";
import type { HassEntity } from "@/types/ha";

const HIGHLIGHT_DURATION = 1500; // ms

/**
 * Hook to detect state changes and trigger highlight animation
 */
export function useEntityHighlight(entity: HassEntity): boolean {
  const [highlight, setHighlight] = useState(false);
  const previousStateRef = useRef<string>(entity.state);
  const previousLastChangedRef = useRef<string>(entity.last_changed);

  useEffect(() => {
    // Check if state actually changed (not just re-render)
    const stateChanged = previousStateRef.current !== entity.state;
    const lastChangedChanged = previousLastChangedRef.current !== entity.last_changed;

    if (stateChanged || lastChangedChanged) {
      // Only highlight if this isn't the initial render
      if (previousStateRef.current !== undefined) {
        setHighlight(true);
        const timer = setTimeout(() => setHighlight(false), HIGHLIGHT_DURATION);
        return () => clearTimeout(timer);
      }
    }

    previousStateRef.current = entity.state;
    previousLastChangedRef.current = entity.last_changed;
  }, [entity.state, entity.last_changed]);

  return highlight;
}

/**
 * Hook to track multiple entity states for batch highlighting
 */
export function useEntitiesHighlight(entityIds: string[], entities: Record<string, HassEntity>) {
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());
  const previousStatesRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    const newHighlighted = new Set<string>();

    for (const entityId of entityIds) {
      const entity = entities[entityId];
      if (!entity) continue;

      const previousState = previousStatesRef.current.get(entityId);
      if (previousState !== undefined && previousState !== entity.state) {
        newHighlighted.add(entityId);
      }
      previousStatesRef.current.set(entityId, entity.state);
    }

    if (newHighlighted.size > 0) {
      setHighlightedIds((prev) => new Set([...prev, ...newHighlighted]));

      const timer = setTimeout(() => {
        setHighlightedIds((prev) => {
          const updated = new Set(prev);
          for (const id of newHighlighted) {
            updated.delete(id);
          }
          return updated;
        });
      }, HIGHLIGHT_DURATION);

      return () => clearTimeout(timer);
    }
  }, [entityIds, entities]);

  return highlightedIds;
}

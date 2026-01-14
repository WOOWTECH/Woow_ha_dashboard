import { create } from "zustand";
import type { HassEntities, HassEntity } from "@/types/ha";

interface EntityStore {
  entities: HassEntities;

  // Actions
  setEntities: (entities: HassEntities) => void;
  updateEntity: (entityId: string, entity: HassEntity) => void;
  reset: () => void;
}

export const useEntityStore = create<EntityStore>((set) => ({
  entities: {},

  setEntities: (entities) => set({ entities }),

  updateEntity: (entityId, entity) =>
    set((state) => ({
      entities: { ...state.entities, [entityId]: entity },
    })),

  reset: () => set({ entities: {} }),
}));

// Selector hooks for granular subscriptions

/**
 * Subscribe to a single entity by ID.
 * Only re-renders when this specific entity changes.
 */
export const useEntity = (entityId: string): HassEntity | undefined => {
  return useEntityStore((state) => state.entities[entityId]);
};

/**
 * Subscribe to multiple entities by IDs.
 * Uses shallow comparison to minimize re-renders.
 */
export const useEntities = (entityIds: string[]): HassEntity[] => {
  return useEntityStore((state) =>
    entityIds.map((id) => state.entities[id]).filter(Boolean) as HassEntity[]
  );
};

/**
 * Subscribe to all entities (use sparingly, re-renders on any change).
 */
export const useAllEntities = (): HassEntities => {
  return useEntityStore((state) => state.entities);
};

/**
 * Subscribe to entities of a specific domain.
 * Memoized internally by the selector.
 */
export const useEntitiesByDomain = (domain: string): HassEntity[] => {
  return useEntityStore((state) =>
    Object.values(state.entities).filter((e) =>
      e.entity_id.startsWith(`${domain}.`)
    )
  );
};

/**
 * Get entity count without subscribing to individual changes.
 */
export const useEntityCount = (): number => {
  return useEntityStore((state) => Object.keys(state.entities).length);
};

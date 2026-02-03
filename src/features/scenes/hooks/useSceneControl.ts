'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useSceneControl - HA Core compatible scene control hook
 *
 * Provides scene control logic matching HA Core behavior.
 * Scenes can be activated to set multiple entities to predefined states.
 */

export interface SceneAttributes {
  friendly_name?: string;
  entity_id?: string[];
  icon?: string;
}

export interface UseSceneControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseSceneControlReturn {
  // State
  state: string;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  entityIds: string[];
  entityCount: number;
  icon?: string;

  // Actions
  activate: (transition?: number) => Promise<void>;
}

export function useSceneControl({
  entity,
  callService,
}: UseSceneControlOptions): UseSceneControlReturn {
  const attrs = entity?.attributes as SceneAttributes | undefined;

  // State values
  const state = entity?.state ?? 'unknown';
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Scene';

  // Entity list
  const entityIds = attrs?.entity_id ?? [];
  const entityCount = entityIds.length;

  // Actions with error handling
  const activate = useCallback(async (transition?: number) => {
    if (!entity) return;
    try {
      const data: Record<string, unknown> = {};
      if (transition !== undefined) {
        data.transition = transition;
      }
      await callService('scene', 'turn_on', data, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to activate scene:', error);
      throw error;
    }
  }, [entity, callService]);

  return {
    // State
    state,
    isUnavailable,
    friendlyName,

    // Attributes
    entityIds,
    entityCount,
    icon: attrs?.icon,

    // Actions
    activate,
  };
}

export default useSceneControl;

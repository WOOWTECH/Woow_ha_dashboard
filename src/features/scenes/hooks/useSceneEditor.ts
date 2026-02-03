'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';

/**
 * useSceneEditor - Scene editor state management hook
 *
 * Manages Live Mode (real-time state capture) and Review Mode (state adjustment)
 * for creating and editing HA scenes.
 */

// Domains supported in scenes
export const SCENE_DOMAINS = [
  'light',
  'switch',
  'cover',
  'fan',
  'climate',
  'media_player',
  'input_boolean',
  'input_number',
  'input_select',
  'lock',
  'vacuum',
  'humidifier',
  'water_heater',
  'valve',
];

export type EditorMode = 'live' | 'review';

export interface SceneEntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface UseSceneEditorOptions {
  sceneId?: string; // For editing existing scene
  initialEntityId?: string; // Pre-populate with this entity
}

export interface UseSceneEditorReturn {
  // Metadata
  name: string;
  setName: (name: string) => void;
  icon: string;
  setIcon: (icon: string) => void;

  // Mode
  mode: EditorMode;
  setMode: (mode: EditorMode) => void;

  // Entities
  selectedEntities: SceneEntityState[];
  availableEntities: HassEntity[];
  addEntity: (entity: HassEntity) => void;
  removeEntity: (entityId: string) => void;
  updateEntityState: (entityId: string, updates: Partial<SceneEntityState>) => void;

  // Actions
  captureStates: () => void;
  save: () => Promise<void>;
  apply: () => Promise<void>;
  deleteScene: () => Promise<void>;

  // State
  isDirty: boolean;
  isSubmitting: boolean;
  isEditing: boolean;
  error: string | null;

  // Helpers
  getEntityByState: (entityId: string) => SceneEntityState | undefined;
  getCurrentEntity: (entityId: string) => HassEntity | undefined;
}

// Helper to generate scene ID from name
function generateSceneId(sceneName: string): string {
  return sceneName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

// Extract relevant attributes for a scene based on domain
function extractSceneAttributes(entity: HassEntity): Record<string, unknown> {
  const attrs: Record<string, unknown> = {};
  const domain = entity.entity_id.split('.')[0];

  if (domain === 'light') {
    if (entity.attributes.brightness !== undefined) {
      attrs.brightness = entity.attributes.brightness;
    }
    if (entity.attributes.color_temp !== undefined) {
      attrs.color_temp = entity.attributes.color_temp;
    }
    if (entity.attributes.rgb_color !== undefined) {
      attrs.rgb_color = entity.attributes.rgb_color;
    }
    if (entity.attributes.hs_color !== undefined) {
      attrs.hs_color = entity.attributes.hs_color;
    }
    if (entity.attributes.color_mode !== undefined) {
      attrs.color_mode = entity.attributes.color_mode;
    }
  } else if (domain === 'cover') {
    if (entity.attributes.current_position !== undefined) {
      attrs.position = entity.attributes.current_position;
    }
    if (entity.attributes.current_tilt_position !== undefined) {
      attrs.tilt_position = entity.attributes.current_tilt_position;
    }
  } else if (domain === 'climate') {
    if (entity.attributes.temperature !== undefined) {
      attrs.temperature = entity.attributes.temperature;
    }
    if (entity.attributes.target_temp_high !== undefined) {
      attrs.target_temp_high = entity.attributes.target_temp_high;
    }
    if (entity.attributes.target_temp_low !== undefined) {
      attrs.target_temp_low = entity.attributes.target_temp_low;
    }
    if (entity.attributes.hvac_mode !== undefined) {
      attrs.hvac_mode = entity.attributes.hvac_mode;
    }
  } else if (domain === 'fan') {
    if (entity.attributes.percentage !== undefined) {
      attrs.percentage = entity.attributes.percentage;
    }
    if (entity.attributes.preset_mode !== undefined) {
      attrs.preset_mode = entity.attributes.preset_mode;
    }
    if (entity.attributes.oscillating !== undefined) {
      attrs.oscillating = entity.attributes.oscillating;
    }
  } else if (domain === 'media_player') {
    if (entity.attributes.volume_level !== undefined) {
      attrs.volume_level = entity.attributes.volume_level;
    }
    if (entity.attributes.source !== undefined) {
      attrs.source = entity.attributes.source;
    }
    if (entity.attributes.is_volume_muted !== undefined) {
      attrs.is_volume_muted = entity.attributes.is_volume_muted;
    }
  } else if (domain === 'humidifier') {
    if (entity.attributes.humidity !== undefined) {
      attrs.humidity = entity.attributes.humidity;
    }
    if (entity.attributes.mode !== undefined) {
      attrs.mode = entity.attributes.mode;
    }
  } else if (domain === 'water_heater') {
    if (entity.attributes.temperature !== undefined) {
      attrs.temperature = entity.attributes.temperature;
    }
    if (entity.attributes.operation_mode !== undefined) {
      attrs.operation_mode = entity.attributes.operation_mode;
    }
  } else if (domain === 'input_number') {
    // For input_number, we store the state value itself
  } else if (domain === 'input_select') {
    // For input_select, state is the selected option
  }

  return attrs;
}

export function useSceneEditor({
  sceneId,
  initialEntityId,
}: UseSceneEditorOptions = {}): UseSceneEditorReturn {
  const { entities, callService } = useHomeAssistant();

  // Metadata state
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('mdi:palette');

  // Mode state
  const [mode, setMode] = useState<EditorMode>('live');

  // Entity state
  const [selectedEntities, setSelectedEntities] = useState<SceneEntityState[]>([]);

  // UI state
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!sceneId;

  // Convert entities object to array
  const entitiesArray = useMemo(() => Object.values(entities), [entities]);

  // Load existing scene on mount
  useEffect(() => {
    if (sceneId && entitiesArray.length > 0) {
      const scene = entitiesArray.find(e => e.entity_id === sceneId);
      if (scene) {
        setName((scene.attributes.friendly_name as string) || '');
        setIcon((scene.attributes.icon as string) || 'mdi:palette');

        // Load scene entities
        const sceneEntityIds = (scene.attributes.entity_id as string[]) || [];
        const states: SceneEntityState[] = [];
        sceneEntityIds.forEach(entityId => {
          const entity = entitiesArray.find(e => e.entity_id === entityId);
          if (entity) {
            states.push({
              entity_id: entityId,
              state: entity.state,
              attributes: extractSceneAttributes(entity),
            });
          }
        });
        setSelectedEntities(states);
      }
    }
  }, [sceneId, entitiesArray]);

  // Pre-populate with initial entity
  useEffect(() => {
    if (initialEntityId && !sceneId && entitiesArray.length > 0) {
      const entity = entitiesArray.find(e => e.entity_id === initialEntityId);
      if (entity) {
        setSelectedEntities([{
          entity_id: entity.entity_id,
          state: entity.state,
          attributes: extractSceneAttributes(entity),
        }]);
      }
    }
  }, [initialEntityId, sceneId, entitiesArray]);

  // Filter available entities (exclude already selected)
  const availableEntities = useMemo(() => {
    const selectedIds = new Set(selectedEntities.map(e => e.entity_id));
    return entitiesArray.filter(e => {
      const domain = e.entity_id.split('.')[0];
      return SCENE_DOMAINS.includes(domain) && !selectedIds.has(e.entity_id);
    });
  }, [entitiesArray, selectedEntities]);

  // Add entity to scene
  const addEntity = useCallback((entity: HassEntity) => {
    setSelectedEntities(prev => [
      ...prev,
      {
        entity_id: entity.entity_id,
        state: entity.state,
        attributes: extractSceneAttributes(entity),
      },
    ]);
    setIsDirty(true);
  }, []);

  // Remove entity from scene
  const removeEntity = useCallback((entityId: string) => {
    setSelectedEntities(prev => prev.filter(e => e.entity_id !== entityId));
    setIsDirty(true);
  }, []);

  // Update entity state in scene
  const updateEntityState = useCallback((entityId: string, updates: Partial<SceneEntityState>) => {
    setSelectedEntities(prev =>
      prev.map(e => (e.entity_id === entityId ? { ...e, ...updates } : e))
    );
    setIsDirty(true);
  }, []);

  // Capture current states from HA
  const captureStates = useCallback(() => {
    setSelectedEntities(prev =>
      prev.map(se => {
        const entity = entitiesArray.find(e => e.entity_id === se.entity_id);
        if (entity) {
          return {
            entity_id: se.entity_id,
            state: entity.state,
            attributes: extractSceneAttributes(entity),
          };
        }
        return se;
      })
    );
    setMode('review');
    setIsDirty(true);
  }, [entitiesArray]);

  // Save scene
  const save = useCallback(async () => {
    if (!name.trim() || selectedEntities.length === 0) {
      setError('Scene name and at least one entity are required');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Build entity states object for scene.create
      const entityStates: Record<string, unknown> = {};
      selectedEntities.forEach(se => {
        entityStates[se.entity_id] = {
          state: se.state,
          ...se.attributes,
        };
      });

      const sceneIdValue = sceneId
        ? sceneId.replace('scene.', '')
        : generateSceneId(name);

      await callService('scene', 'create', {
        scene_id: sceneIdValue,
        name: name.trim(),
        icon: icon,
        entities: entityStates,
      });

      setIsDirty(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save scene';
      setError(errorMessage);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, [name, selectedEntities, sceneId, callService]);

  // Apply (activate) scene
  const apply = useCallback(async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      if (!sceneId) {
        // For new scenes, save first then apply
        await save();
        const newSceneId = `scene.${generateSceneId(name)}`;
        await callService('scene', 'turn_on', {}, { entity_id: newSceneId });
      } else {
        await callService('scene', 'turn_on', {}, { entity_id: sceneId });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to apply scene';
      setError(errorMessage);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, [sceneId, name, save, callService]);

  // Delete scene
  const deleteScene = useCallback(async () => {
    if (!sceneId) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await callService('scene', 'delete', {}, { entity_id: sceneId });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete scene';
      setError(errorMessage);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, [sceneId, callService]);

  // Get entity state from selected entities
  const getEntityByState = useCallback(
    (entityId: string) => selectedEntities.find(e => e.entity_id === entityId),
    [selectedEntities]
  );

  // Get current HA entity
  const getCurrentEntity = useCallback(
    (entityId: string) => entitiesArray.find(e => e.entity_id === entityId),
    [entitiesArray]
  );

  return {
    // Metadata
    name,
    setName: (newName: string) => {
      setName(newName);
      setIsDirty(true);
    },
    icon,
    setIcon: (newIcon: string) => {
      setIcon(newIcon);
      setIsDirty(true);
    },

    // Mode
    mode,
    setMode,

    // Entities
    selectedEntities,
    availableEntities,
    addEntity,
    removeEntity,
    updateEntityState,

    // Actions
    captureStates,
    save,
    apply,
    deleteScene,

    // State
    isDirty,
    isSubmitting,
    isEditing,
    error,

    // Helpers
    getEntityByState,
    getCurrentEntity,
  };
}

export default useSceneEditor;

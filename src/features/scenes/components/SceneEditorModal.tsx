"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import { cn } from "@/lib/utils/cn";
import {
  X,
  Plus,
  Camera,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { MdiIconPicker, getIconPath } from "@/components/ui/MdiIconPicker";
import { mdiPalette } from "@mdi/js";
import type { HassEntity } from "@/types/ha";

// Domains that make sense for scenes - expanded list for better coverage
const SCENE_DOMAINS = [
  "light",
  "switch",
  "cover",
  "fan",
  "climate",
  "media_player",
  "input_boolean",
  "input_number",
  "input_select",
  "lock",
  "vacuum",
  "humidifier",
  "script",
  "automation",
  "button",
  "select",
  "number",
  "text",
  "binary_sensor",
  "sensor",
  "camera",
  "alarm_control_panel",
  "water_heater",
  "remote",
  "siren",
  "valve",
];

interface SceneEntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

interface SceneEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingScene?: HassEntity | null;
  onSuccess?: () => void;
}

export function SceneEditorModal({
  isOpen,
  onClose,
  editingScene,
  onSuccess,
}: SceneEditorModalProps) {
  const { entities, callService } = useHomeAssistant();
  const areas = useRegistryStore((s) => s.areas);
  const haEntities = useRegistryStore((s) => s.entities);

  // Form state
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("mdi:palette");
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [selectedEntities, setSelectedEntities] = useState<SceneEntityState[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Entity picker state
  const [showEntityPicker, setShowEntityPicker] = useState(false);
  const [entitySearch, setEntitySearch] = useState("");
  const [expandedEntity, setExpandedEntity] = useState<string | null>(null);

  // Track if modal was previously open to prevent resetting on entity updates
  const wasOpenRef = useRef(false);

  // Convert entities object to array
  const entitiesArray = useMemo(() => {
    const arr = Object.values(entities);
    console.log("[SceneEditor] Total entities:", arr.length);
    return arr;
  }, [entities]);

  // Reset form ONLY when modal transitions from closed to open
  useEffect(() => {
    // Only reset when transitioning from closed to open
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (justOpened) {
      if (editingScene) {
        // Load existing scene data
        setName(editingScene.attributes.friendly_name as string || "");
        setIcon(editingScene.attributes.icon as string || "mdi:palette");
        // Scene entities are in attributes.entity_id array
        const sceneEntities = (editingScene.attributes.entity_id as string[]) || [];
        const states: SceneEntityState[] = [];
        sceneEntities.forEach((entityId) => {
          const entity = entitiesArray.find((e) => e.entity_id === entityId);
          if (entity) {
            states.push({
              entity_id: entityId,
              state: entity.state,
              attributes: extractSceneAttributes(entity),
            });
          }
        });
        setSelectedEntities(states);
      } else {
        // New scene - reset form
        setName("");
        setIcon("mdi:palette");
        setSelectedEntities([]);
      }
    }
  }, [isOpen, editingScene, entitiesArray]);

  // Filter entities for picker
  const availableEntities = useMemo(() => {
    const selected = new Set(selectedEntities.map((e) => e.entity_id));
    let filtered = entitiesArray.filter((e) => {
      const domain = e.entity_id.split(".")[0];
      return SCENE_DOMAINS.includes(domain) && !selected.has(e.entity_id);
    });

    console.log("[SceneEditor] Filtered entities for scene domains:", filtered.length);

    if (entitySearch) {
      const search = entitySearch.toLowerCase();
      filtered = filtered.filter((e) => {
        const name = e.attributes.friendly_name as string || e.entity_id;
        return name.toLowerCase().includes(search) || e.entity_id.includes(search);
      });
    }

    return filtered;
  }, [entitiesArray, selectedEntities, entitySearch]);

  // Group entities by domain
  const groupedEntities = useMemo(() => {
    const groups: Record<string, HassEntity[]> = {};
    availableEntities.forEach((entity) => {
      const domain = entity.entity_id.split(".")[0];
      if (!groups[domain]) groups[domain] = [];
      groups[domain].push(entity);
    });
    return groups;
  }, [availableEntities]);

  // Capture snapshot of current states
  const handleSnapshot = useCallback(() => {
    const currentStates: SceneEntityState[] = [];
    entitiesArray.forEach((entity) => {
      const domain = entity.entity_id.split(".")[0];
      if (SCENE_DOMAINS.includes(domain)) {
        // Only include entities that are "on" or have meaningful state
        if (entity.state !== "unavailable" && entity.state !== "unknown") {
          currentStates.push({
            entity_id: entity.entity_id,
            state: entity.state,
            attributes: extractSceneAttributes(entity),
          });
        }
      }
    });
    setSelectedEntities(currentStates);
  }, [entitiesArray]);

  // Add entity to scene
  const addEntity = useCallback((entity: HassEntity) => {
    console.log("[SceneEditor] Adding entity:", entity.entity_id);
    setSelectedEntities((prev) => {
      const newList = [
        ...prev,
        {
          entity_id: entity.entity_id,
          state: entity.state,
          attributes: extractSceneAttributes(entity),
        },
      ];
      console.log("[SceneEditor] Selected entities count:", newList.length);
      return newList;
    });
  }, []);

  // Remove entity from scene
  const removeEntity = useCallback((entityId: string) => {
    setSelectedEntities((prev) => prev.filter((e) => e.entity_id !== entityId));
  }, []);

  // Update entity state in scene
  const updateEntityState = useCallback(
    (entityId: string, updates: Partial<SceneEntityState>) => {
      setSelectedEntities((prev) =>
        prev.map((e) => (e.entity_id === entityId ? { ...e, ...updates } : e))
      );
    },
    []
  );

  // Save scene
  const handleSave = async () => {
    if (!name.trim() || selectedEntities.length === 0) return;

    setIsSubmitting(true);
    try {
      // Build entity states object for scene.create
      const entityStates: Record<string, unknown> = {};
      selectedEntities.forEach((se) => {
        entityStates[se.entity_id] = {
          state: se.state,
          ...se.attributes,
        };
      });

      const sceneId = editingScene
        ? editingScene.entity_id.replace("scene.", "")
        : name.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");

      console.log("[SceneEditor] Creating scene:", sceneId, "with entities:", entityStates);

      // scene.create service - only pass scene_id and entities (not snapshot)
      await callService("scene", "create", {
        scene_id: sceneId,
        entities: entityStates,
      });

      console.log("[SceneEditor] Scene created successfully!");
      onSuccess?.();
      onClose();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
      console.error("[SceneEditor] Failed to save scene:", errorMessage, error);
      alert(`Failed to create scene: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
            <h2 className="text-lg font-semibold text-text-primary">
              {editingScene ? "Edit Scene" : "Create Scene"}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-bg-secondary text-text-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-140px)] p-4 space-y-4">
            {/* Name & Icon */}
            <div className="flex gap-3">
              <div className="relative">
                <button
                  onClick={() => setShowIconPicker(!showIconPicker)}
                  className="w-12 h-12 flex items-center justify-center rounded-xl border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] hover:border-accent transition-colors"
                >
                  <MdiIcon
                    path={getIconPath(icon) || mdiPalette}
                    size={24}
                    className="text-accent"
                  />
                </button>
                {showIconPicker && (
                  <div className="absolute top-full left-0 mt-2 z-10">
                    <MdiIconPicker
                      value={icon}
                      onChange={(newIcon) => {
                        setIcon(newIcon);
                        setShowIconPicker(false);
                      }}
                      onClose={() => setShowIconPicker(false)}
                    />
                  </div>
                )}
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Scene name..."
                className="flex-1 px-4 py-2 rounded-xl border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary placeholder:text-text-tertiary
                           focus:outline-none focus:ring-1 focus:ring-accent/50"
              />
            </div>

            {/* Debug Info */}
            <div className="text-xs text-text-tertiary bg-bg-secondary/50 p-2 rounded-lg">
              Debug: Total HA entities: {entitiesArray.length} | Filtered for scenes: {availableEntities.length} | Domains: {Object.keys(groupedEntities).join(", ") || "none"}
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleSnapshot}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent/10 text-accent
                           hover:bg-accent/20 transition-colors"
              >
                <Camera className="w-4 h-4" />
                Snapshot Current States
              </button>
              <button
                onClick={() => {
                  console.log("[SceneEditor] Add Entity clicked, availableEntities:", availableEntities.length, "groupedEntities keys:", Object.keys(groupedEntities));
                  setShowEntityPicker(true);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-secondary
                           text-text-primary hover:bg-bg-secondary/80 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Entity ({availableEntities.length})
              </button>
            </div>

            {/* Selected Entities */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-text-secondary">
                Scene Entities ({selectedEntities.length})
              </h3>
              {selectedEntities.length === 0 ? (
                <div className="p-8 text-center text-text-secondary border border-dashed border-border rounded-xl">
                  No entities added yet. Use Snapshot or Add Entity to get started.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedEntities.map((se) => {
                    const entity = entitiesArray.find((e) => e.entity_id === se.entity_id);
                    return (
                      <SceneEntityCard
                        key={se.entity_id}
                        entityState={se}
                        currentEntity={entity}
                        expanded={expandedEntity === se.entity_id}
                        onToggleExpand={() =>
                          setExpandedEntity(
                            expandedEntity === se.entity_id ? null : se.entity_id
                          )
                        }
                        onRemove={() => removeEntity(se.entity_id)}
                        onUpdate={(updates) => updateEntityState(se.entity_id, updates)}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 p-4 bg-black/[0.02] dark:bg-white/[0.02]">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-primary
                         hover:bg-bg-secondary/80 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!name.trim() || selectedEntities.length === 0 || isSubmitting}
              className="px-4 py-2 rounded-lg bg-accent text-white font-medium
                         hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : editingScene ? "Update Scene" : "Create Scene"}
            </button>
          </div>
        </motion.div>

      </motion.div>
    </AnimatePresence>

    {/* Entity Picker Modal - rendered via Portal completely outside parent modal */}
    {showEntityPicker && typeof document !== "undefined" && createPortal(
      <EntityPickerModal
        isOpen={showEntityPicker}
        onClose={() => {
          console.log("[SceneEditor] Closing entity picker");
          setShowEntityPicker(false);
          setEntitySearch("");
        }}
        search={entitySearch}
        onSearchChange={setEntitySearch}
        groupedEntities={groupedEntities}
        onSelect={(entity) => {
          console.log("[SceneEditor] Entity selected in picker:", entity.entity_id);
          addEntity(entity);
        }}
      />,
      document.body
    )}
  </>
  );
}

// Helper to extract relevant attributes for a scene
function extractSceneAttributes(entity: HassEntity): Record<string, unknown> {
  const attrs: Record<string, unknown> = {};
  const domain = entity.entity_id.split(".")[0];

  if (domain === "light") {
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
  } else if (domain === "cover") {
    if (entity.attributes.current_position !== undefined) {
      attrs.position = entity.attributes.current_position;
    }
    if (entity.attributes.current_tilt_position !== undefined) {
      attrs.tilt_position = entity.attributes.current_tilt_position;
    }
  } else if (domain === "climate") {
    if (entity.attributes.temperature !== undefined) {
      attrs.temperature = entity.attributes.temperature;
    }
    if (entity.attributes.hvac_mode !== undefined) {
      attrs.hvac_mode = entity.attributes.hvac_mode;
    }
  } else if (domain === "fan") {
    if (entity.attributes.percentage !== undefined) {
      attrs.percentage = entity.attributes.percentage;
    }
  } else if (domain === "media_player") {
    if (entity.attributes.volume_level !== undefined) {
      attrs.volume_level = entity.attributes.volume_level;
    }
    if (entity.attributes.source !== undefined) {
      attrs.source = entity.attributes.source;
    }
  }

  return attrs;
}

// Scene Entity Card
interface SceneEntityCardProps {
  entityState: SceneEntityState;
  currentEntity?: HassEntity;
  expanded: boolean;
  onToggleExpand: () => void;
  onRemove: () => void;
  onUpdate: (updates: Partial<SceneEntityState>) => void;
}

function SceneEntityCard({
  entityState,
  currentEntity,
  expanded,
  onToggleExpand,
  onRemove,
  onUpdate,
}: SceneEntityCardProps) {
  const name = currentEntity?.attributes.friendly_name as string || entityState.entity_id;
  const domain = entityState.entity_id.split(".")[0];

  return (
    <div className="rounded-[20px] border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)] overflow-hidden">
      <div className="flex items-center justify-between p-3">
        <button
          onClick={onToggleExpand}
          className="flex items-center gap-2 flex-1 text-left"
        >
          <span className="text-sm font-medium text-text-primary">{name}</span>
          <span className="text-xs text-text-tertiary">{entityState.entity_id}</span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-text-secondary ml-auto" />
          ) : (
            <ChevronDown className="w-4 h-4 text-text-secondary ml-auto" />
          )}
        </button>
        <button
          onClick={onRemove}
          className="p-1.5 rounded-lg hover:bg-red-500/10 text-text-secondary hover:text-red-500"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {expanded && (
        <div className="p-3 pt-3 space-y-3 bg-black/[0.02] dark:bg-white/[0.02]">
          {/* State toggle */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-secondary w-16">State:</span>
            <select
              value={entityState.state}
              onChange={(e) => onUpdate({ state: e.target.value })}
              className="flex-1 px-2 py-1 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-sm
                         text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
            >
              <option value="on">On</option>
              <option value="off">Off</option>
            </select>
          </div>

          {/* Domain-specific controls */}
          {domain === "light" && entityState.state === "on" && (
            <>
              {entityState.attributes.brightness !== undefined && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-secondary w-16">Brightness:</span>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={entityState.attributes.brightness as number}
                    onChange={(e) =>
                      onUpdate({
                        attributes: {
                          ...entityState.attributes,
                          brightness: parseInt(e.target.value),
                        },
                      })
                    }
                    className="flex-1"
                  />
                  <span className="text-xs text-text-secondary w-10 text-right">
                    {Math.round(((entityState.attributes.brightness as number) / 255) * 100)}%
                  </span>
                </div>
              )}
            </>
          )}

          {domain === "cover" && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-secondary w-16">Position:</span>
              <input
                type="range"
                min="0"
                max="100"
                value={(entityState.attributes.position as number) || 0}
                onChange={(e) =>
                  onUpdate({
                    attributes: {
                      ...entityState.attributes,
                      position: parseInt(e.target.value),
                    },
                  })
                }
                className="flex-1"
              />
              <span className="text-xs text-text-secondary w-10 text-right">
                {(entityState.attributes.position as number) || 0}%
              </span>
            </div>
          )}

          {domain === "fan" && entityState.state === "on" && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-secondary w-16">Speed:</span>
              <input
                type="range"
                min="0"
                max="100"
                value={(entityState.attributes.percentage as number) || 0}
                onChange={(e) =>
                  onUpdate({
                    attributes: {
                      ...entityState.attributes,
                      percentage: parseInt(e.target.value),
                    },
                  })
                }
                className="flex-1"
              />
              <span className="text-xs text-text-secondary w-10 text-right">
                {(entityState.attributes.percentage as number) || 0}%
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Entity Picker Modal
interface EntityPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  search: string;
  onSearchChange: (search: string) => void;
  groupedEntities: Record<string, HassEntity[]>;
  onSelect: (entity: HassEntity) => void;
}

function EntityPickerModal({
  isOpen,
  onClose,
  search,
  onSearchChange,
  groupedEntities,
  onSelect,
}: EntityPickerModalProps) {
  // Debug: Log when EntityPickerModal renders
  console.log("[EntityPickerModal] Rendering, isOpen:", isOpen, "groupedEntities keys:", Object.keys(groupedEntities), "total entities:", Object.values(groupedEntities).flat().length);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-md max-h-[70vh] overflow-hidden rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-text-primary">Add Entity</h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-bg-secondary text-text-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search entities..."
              className="w-full pl-10 pr-4 py-2 border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] rounded-lg
                         text-text-primary placeholder:text-text-secondary text-sm
                         focus:outline-none focus:ring-1 focus:ring-accent/50"
              autoFocus
            />
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(70vh-120px)] p-2">
          {/* Debug info in picker */}
          <div className="text-xs text-text-tertiary bg-yellow-500/10 p-2 rounded mb-2">
            Picker Debug: {Object.keys(groupedEntities).length} domains, {Object.values(groupedEntities).flat().length} entities
          </div>
          {Object.keys(groupedEntities).length === 0 ? (
            <div className="p-8 text-center text-text-secondary">
              <p>No entities found</p>
              <p className="text-xs mt-2">
                Make sure you are connected to Home Assistant and have entities in supported domains:
                light, switch, cover, fan, climate, media_player, input_boolean, input_number, input_select, lock, vacuum, humidifier
              </p>
            </div>
          ) : (
            Object.entries(groupedEntities).map(([domain, domainEntities]) => (
              <div key={domain} className="mb-2">
                <div className="px-2 py-1 text-xs font-medium text-text-secondary uppercase">
                  {domain}
                </div>
                {domainEntities.map((entity) => (
                  <button
                    key={entity.entity_id}
                    onClick={() => {
                      onSelect(entity);
                      onClose();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg
                               hover:bg-bg-secondary text-left transition-colors"
                  >
                    <span className="text-sm text-text-primary">
                      {entity.attributes.friendly_name as string || entity.entity_id}
                    </span>
                    <span className="text-xs text-text-tertiary ml-auto">
                      {entity.state}
                    </span>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default SceneEditorModal;

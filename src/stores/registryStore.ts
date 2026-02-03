import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import React from "react";
import type { Connection } from "home-assistant-js-websocket";
import type {
  RegistryStore,
  EntityRegistryEntry,
  DeviceRegistryEntry,
  AreaRegistryEntry,
  LabelRegistryEntry,
  FloorRegistryEntry,
  EntityUpdatePayload,
  DeviceUpdatePayload,
  CreateAreaPayload,
  UpdateAreaPayload,
  CreateFloorPayload,
  UpdateFloorPayload,
  CreateLabelPayload,
  UpdateLabelPayload,
  RegistryEvent,
} from "./types";

const REGISTRY_EVENTS = [
  "entity_registry_updated",
  "device_registry_updated",
  "area_registry_updated",
  "label_registry_updated",
  "floor_registry_updated",
] as const;

// Stable empty array to prevent infinite re-renders in selectors
const EMPTY_ARRAY: string[] = [];

// Debounce timeout for rebuildMaps to avoid rapid successive rebuilds
let rebuildMapsTimeoutId: ReturnType<typeof setTimeout> | null = null;
const REBUILD_MAPS_DEBOUNCE_MS = 50;

const initialState = {
  devices: [] as DeviceRegistryEntry[],
  areas: [] as AreaRegistryEntry[],
  entities: [] as EntityRegistryEntry[],
  labels: [] as LabelRegistryEntry[],
  floors: [] as FloorRegistryEntry[],
  entityById: new Map<string, EntityRegistryEntry>(),
  deviceById: new Map<string, DeviceRegistryEntry>(),
  areaById: new Map<string, AreaRegistryEntry>(),
  labelById: new Map<string, LabelRegistryEntry>(),
  floorById: new Map<string, FloorRegistryEntry>(),
  entitiesByDevice: new Map<string, string[]>(),
  entitiesByArea: new Map<string, string[]>(),
  devicesByArea: new Map<string, string[]>(),
  areasByFloor: new Map<string, string[]>(),
  entityToArea: new Map<string, string>(),
  isLoading: false,
  isSubscribed: false,
  error: null as string | null,
};

export const useRegistryStore = create<RegistryStore>((set, get) => ({
  ...initialState,

  fetchAll: async (conn: Connection) => {
    set({ isLoading: true, error: null });

    try {
      const [devices, areas, entities, labels, floors] = await Promise.all([
        conn.sendMessagePromise<DeviceRegistryEntry[]>({
          type: "config/device_registry/list",
        }),
        conn.sendMessagePromise<AreaRegistryEntry[]>({
          type: "config/area_registry/list",
        }),
        conn.sendMessagePromise<EntityRegistryEntry[]>({
          type: "config/entity_registry/list",
        }),
        conn.sendMessagePromise<LabelRegistryEntry[]>({
          type: "config/label_registry/list",
        }).catch(() => [] as LabelRegistryEntry[]), // Labels might not exist
        conn.sendMessagePromise<FloorRegistryEntry[]>({
          type: "config/floor_registry/list",
        }).catch(() => [] as FloorRegistryEntry[]), // Floors might not exist
      ]);

      set({
        devices,
        areas,
        entities,
        labels,
        floors,
        isLoading: false,
      });

      // Rebuild lookup and relationship maps
      get().rebuildMaps();
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to fetch registries",
      });
      throw error;
    }
  },

  subscribeToUpdates: (conn: Connection) => {
    const unsubscribeFns: (() => void)[] = [];

    const handleEvent = async (event: RegistryEvent) => {
      const { action, entity_id, device_id, area_id } = event.data;
      const state = get();

      switch (event.event_type) {
        case "entity_registry_updated":
          if (action === "remove" && entity_id) {
            state.removeEntity(entity_id);
          } else if (entity_id) {
            // Refetch entity for create/update
            try {
              const result = await conn.sendMessagePromise<EntityRegistryEntry>({
                type: "config/entity_registry/get",
                entity_id,
              });
              state.upsertEntity(result);
            } catch {
              // Entity might have been removed between event and fetch
            }
          }
          break;

        case "device_registry_updated":
          if (action === "remove" && device_id) {
            state.removeDevice(device_id);
          } else if (device_id) {
            try {
              const result = await conn.sendMessagePromise<DeviceRegistryEntry>({
                type: "config/device_registry/get",
                device_id,
              });
              state.upsertDevice(result);
            } catch {
              // Device might have been removed
            }
          }
          break;

        case "area_registry_updated":
          if (action === "remove" && area_id) {
            state.removeArea(area_id);
          } else if (area_id) {
            try {
              const areas = await conn.sendMessagePromise<AreaRegistryEntry[]>({
                type: "config/area_registry/list",
              });
              const area = areas.find((a) => a.area_id === area_id);
              if (area) {
                state.upsertArea(area);
              }
            } catch {
              // Area might have been removed
            }
          }
          break;

        case "label_registry_updated":
          // Refetch all labels on any change
          try {
            const labels = await conn.sendMessagePromise<LabelRegistryEntry[]>({
              type: "config/label_registry/list",
            });
            set({ labels });
            get().rebuildMaps();
          } catch {
            // Labels might not be supported
          }
          break;

        case "floor_registry_updated":
          if (action === "remove" && event.data.floor_id) {
            state.removeFloor(event.data.floor_id);
          } else if (event.data.floor_id) {
            try {
              const floors = await conn.sendMessagePromise<FloorRegistryEntry[]>({
                type: "config/floor_registry/list",
              });
              const floor = floors.find((f) => f.floor_id === event.data.floor_id);
              if (floor) {
                state.upsertFloor(floor);
              }
            } catch {
              // Floor might have been removed
            }
          }
          break;
      }
    };

    // Subscribe to each registry event type using Promise.all to avoid race conditions
    const subscriptionPromises = REGISTRY_EVENTS.map((eventType) =>
      conn.subscribeEvents(handleEvent, eventType)
    );

    // Track subscription state for proper cleanup
    let subscriptionsReady = false;
    let cleanupRequested = false;

    Promise.all(subscriptionPromises)
      .then((unsubscribers) => {
        if (cleanupRequested) {
          // Cleanup was requested before subscriptions completed - unsubscribe immediately
          unsubscribers.forEach((fn) => fn());
        } else {
          unsubscribeFns.push(...unsubscribers);
          subscriptionsReady = true;
          set({ isSubscribed: true });
        }
      })
      .catch((error) => {
        console.error("Failed to subscribe to registry events:", error);
      });

    // Return unsubscribe function
    return () => {
      if (subscriptionsReady) {
        unsubscribeFns.forEach((fn) => fn());
      } else {
        // Mark cleanup as requested - Promise.all will handle it when ready
        cleanupRequested = true;
      }
      set({ isSubscribed: false });
    };
  },

  updateEntity: async (conn: Connection, entityId: string, updates: EntityUpdatePayload) => {
    const state = get();
    const previous = state.entityById.get(entityId);

    if (!previous) {
      throw new Error(`Entity ${entityId} not found`);
    }

    // Optimistic update
    state.upsertEntity({ ...previous, ...updates } as EntityRegistryEntry);

    try {
      await conn.sendMessagePromise({
        type: "config/entity_registry/update",
        entity_id: entityId,
        ...updates,
      });
      // WebSocket event will confirm/correct
    } catch (error) {
      // Rollback on failure
      state.upsertEntity(previous);
      throw error;
    }
  },

  updateDevice: async (conn: Connection, deviceId: string, updates: DeviceUpdatePayload) => {
    const state = get();
    const previous = state.deviceById.get(deviceId);

    if (!previous) {
      throw new Error(`Device ${deviceId} not found`);
    }

    // Optimistic update
    state.upsertDevice({ ...previous, ...updates } as DeviceRegistryEntry);

    try {
      await conn.sendMessagePromise({
        type: "config/device_registry/update",
        device_id: deviceId,
        ...updates,
      });
      // WebSocket event will confirm/correct
    } catch (error) {
      // Rollback on failure
      state.upsertDevice(previous);
      throw error;
    }
  },

  upsertEntity: (entity: EntityRegistryEntry) => {
    set((state) => {
      const entities = state.entities.filter((e) => e.entity_id !== entity.entity_id);
      entities.push(entity);
      return { entities };
    });
    get().debouncedRebuildMaps();
  },

  upsertDevice: (device: DeviceRegistryEntry) => {
    set((state) => {
      const devices = state.devices.filter((d) => d.id !== device.id);
      devices.push(device);
      return { devices };
    });
    get().debouncedRebuildMaps();
  },

  upsertArea: (area: AreaRegistryEntry) => {
    set((state) => {
      const areas = state.areas.filter((a) => a.area_id !== area.area_id);
      areas.push(area);
      return { areas };
    });
    get().debouncedRebuildMaps();
  },

  removeEntity: (entityId: string) => {
    set((state) => ({
      entities: state.entities.filter((e) => e.entity_id !== entityId),
    }));
    get().debouncedRebuildMaps();
  },

  removeDevice: (deviceId: string) => {
    set((state) => ({
      devices: state.devices.filter((d) => d.id !== deviceId),
    }));
    get().debouncedRebuildMaps();
  },

  removeArea: (areaId: string) => {
    set((state) => ({
      areas: state.areas.filter((a) => a.area_id !== areaId),
    }));
    get().debouncedRebuildMaps();
  },

  upsertFloor: (floor: FloorRegistryEntry) => {
    set((state) => {
      const floors = state.floors.filter((f) => f.floor_id !== floor.floor_id);
      floors.push(floor);
      return { floors };
    });
    get().debouncedRebuildMaps();
  },

  removeFloor: (floorId: string) => {
    set((state) => ({
      floors: state.floors.filter((f) => f.floor_id !== floorId),
    }));
    get().debouncedRebuildMaps();
  },

  upsertLabel: (label: LabelRegistryEntry) => {
    set((state) => {
      const labels = state.labels.filter((l) => l.label_id !== label.label_id);
      labels.push(label);
      return { labels };
    });
    get().debouncedRebuildMaps();
  },

  removeLabel: (labelId: string) => {
    set((state) => ({
      labels: state.labels.filter((l) => l.label_id !== labelId),
    }));
    get().debouncedRebuildMaps();
  },

  // Area CRUD operations
  createArea: async (conn: Connection, payload: CreateAreaPayload) => {
    // Extract labels - they need to be set separately after creation
    const { labels, ...createPayload } = payload;

    // Create the area first
    const result = await conn.sendMessagePromise<AreaRegistryEntry>({
      type: "config/area_registry/create",
      ...createPayload,
    });

    // If labels provided, update the area with labels
    if (labels && labels.length > 0) {
      const updatedResult = await conn.sendMessagePromise<AreaRegistryEntry>({
        type: "config/area_registry/update",
        area_id: result.area_id,
        labels,
      });
      get().upsertArea(updatedResult);
      return updatedResult;
    }

    get().upsertArea(result);
    return result;
  },

  updateArea: async (conn: Connection, areaId: string, payload: UpdateAreaPayload) => {
    const state = get();
    const previous = state.areaById.get(areaId);

    if (!previous) {
      throw new Error(`Area ${areaId} not found`);
    }

    // Optimistic update
    state.upsertArea({ ...previous, ...payload } as AreaRegistryEntry);

    try {
      const result = await conn.sendMessagePromise<AreaRegistryEntry>({
        type: "config/area_registry/update",
        area_id: areaId,
        ...payload,
      });
      state.upsertArea(result);
      return result;
    } catch (error) {
      // Rollback on failure
      state.upsertArea(previous);
      throw error;
    }
  },

  deleteArea: async (conn: Connection, areaId: string) => {
    const state = get();
    const previous = state.areaById.get(areaId);

    if (!previous) {
      throw new Error(`Area ${areaId} not found`);
    }

    // Optimistic delete
    state.removeArea(areaId);

    try {
      await conn.sendMessagePromise({
        type: "config/area_registry/delete",
        area_id: areaId,
      });
    } catch (error) {
      // Rollback on failure
      state.upsertArea(previous);
      throw error;
    }
  },

  // Floor CRUD operations
  createFloor: async (conn: Connection, payload: CreateFloorPayload) => {
    const result = await conn.sendMessagePromise<FloorRegistryEntry>({
      type: "config/floor_registry/create",
      ...payload,
    });
    get().upsertFloor(result);
    return result;
  },

  updateFloor: async (conn: Connection, floorId: string, payload: UpdateFloorPayload) => {
    const state = get();
    const previous = state.floorById.get(floorId);

    if (!previous) {
      throw new Error(`Floor ${floorId} not found`);
    }

    // Optimistic update
    state.upsertFloor({ ...previous, ...payload } as FloorRegistryEntry);

    try {
      const result = await conn.sendMessagePromise<FloorRegistryEntry>({
        type: "config/floor_registry/update",
        floor_id: floorId,
        ...payload,
      });
      state.upsertFloor(result);
      return result;
    } catch (error) {
      // Rollback on failure
      state.upsertFloor(previous);
      throw error;
    }
  },

  deleteFloor: async (conn: Connection, floorId: string) => {
    const state = get();
    const previous = state.floorById.get(floorId);

    if (!previous) {
      throw new Error(`Floor ${floorId} not found`);
    }

    // Optimistic delete
    state.removeFloor(floorId);

    try {
      await conn.sendMessagePromise({
        type: "config/floor_registry/delete",
        floor_id: floorId,
      });
    } catch (error) {
      // Rollback on failure
      state.upsertFloor(previous);
      throw error;
    }
  },

  // Label CRUD operations
  createLabel: async (conn: Connection, payload: CreateLabelPayload) => {
    const result = await conn.sendMessagePromise<LabelRegistryEntry>({
      type: "config/label_registry/create",
      ...payload,
    });
    get().upsertLabel(result);
    return result;
  },

  updateLabel: async (conn: Connection, labelId: string, payload: UpdateLabelPayload) => {
    const state = get();
    const previous = state.labelById.get(labelId);

    if (!previous) {
      throw new Error(`Label ${labelId} not found`);
    }

    // Optimistic update
    state.upsertLabel({ ...previous, ...payload } as LabelRegistryEntry);

    try {
      const result = await conn.sendMessagePromise<LabelRegistryEntry>({
        type: "config/label_registry/update",
        label_id: labelId,
        ...payload,
      });
      state.upsertLabel(result);
      return result;
    } catch (error) {
      // Rollback on failure
      state.upsertLabel(previous);
      throw error;
    }
  },

  deleteLabel: async (conn: Connection, labelId: string) => {
    const state = get();
    const previous = state.labelById.get(labelId);

    if (!previous) {
      throw new Error(`Label ${labelId} not found`);
    }

    // Optimistic delete
    state.removeLabel(labelId);

    try {
      await conn.sendMessagePromise({
        type: "config/label_registry/delete",
        label_id: labelId,
      });
    } catch (error) {
      // Rollback on failure
      state.upsertLabel(previous);
      throw error;
    }
  },

  debouncedRebuildMaps: () => {
    // Cancel any pending rebuild
    if (rebuildMapsTimeoutId) {
      clearTimeout(rebuildMapsTimeoutId);
    }
    // Schedule a new rebuild
    rebuildMapsTimeoutId = setTimeout(() => {
      rebuildMapsTimeoutId = null;
      get().rebuildMaps();
    }, REBUILD_MAPS_DEBOUNCE_MS);
  },

  rebuildMaps: () => {
    const { devices, areas, entities, labels, floors } = get();

    // Build lookup maps
    const entityById = new Map<string, EntityRegistryEntry>();
    const deviceById = new Map<string, DeviceRegistryEntry>();
    const areaById = new Map<string, AreaRegistryEntry>();
    const labelById = new Map<string, LabelRegistryEntry>();
    const floorById = new Map<string, FloorRegistryEntry>();

    entities.forEach((e) => entityById.set(e.entity_id, e));
    devices.forEach((d) => deviceById.set(d.id, d));
    areas.forEach((a) => areaById.set(a.area_id, a));
    labels.forEach((l) => labelById.set(l.label_id, l));
    floors.forEach((f) => floorById.set(f.floor_id, f));

    // Build relationship maps
    const entitiesByDevice = new Map<string, string[]>();
    const entitiesByArea = new Map<string, string[]>();
    const devicesByArea = new Map<string, string[]>();
    const areasByFloor = new Map<string, string[]>();
    const entityToArea = new Map<string, string>();

    // Entities by device
    entities.forEach((e) => {
      if (e.device_id) {
        const list = entitiesByDevice.get(e.device_id) || [];
        list.push(e.entity_id);
        entitiesByDevice.set(e.device_id, list);
      }
    });

    // Entities by area (directly assigned or via device) + entityToArea map
    entities.forEach((e) => {
      let areaId = e.area_id;

      // If entity has no area but has device, use device's area
      if (!areaId && e.device_id) {
        const device = deviceById.get(e.device_id);
        areaId = device?.area_id || null;
      }

      if (areaId) {
        const list = entitiesByArea.get(areaId) || [];
        list.push(e.entity_id);
        entitiesByArea.set(areaId, list);
        // Also populate entityToArea for filtering
        entityToArea.set(e.entity_id, areaId);
      }
    });

    // Devices by area
    devices.forEach((d) => {
      if (d.area_id) {
        const list = devicesByArea.get(d.area_id) || [];
        list.push(d.id);
        devicesByArea.set(d.area_id, list);
      }
    });

    // Areas by floor
    areas.forEach((a) => {
      if (a.floor_id) {
        const list = areasByFloor.get(a.floor_id) || [];
        list.push(a.area_id);
        areasByFloor.set(a.floor_id, list);
      }
    });

    set({
      entityById,
      deviceById,
      areaById,
      labelById,
      floorById,
      entitiesByDevice,
      entitiesByArea,
      devicesByArea,
      areasByFloor,
      entityToArea,
    });
  },

  reset: () => {
    set(initialState);
  },
}));

// Selector hooks for common use cases
export const useEntityRegistry = (entityId: string) => {
  return useRegistryStore((state) => state.entityById.get(entityId));
};

export const useDeviceRegistry = (deviceId: string) => {
  return useRegistryStore((state) => state.deviceById.get(deviceId));
};

export const useAreaRegistry = (areaId: string) => {
  return useRegistryStore((state) => state.areaById.get(areaId));
};

export const useDeviceEntities = (deviceId: string) => {
  return useRegistryStore((state) => state.entitiesByDevice.get(deviceId) ?? EMPTY_ARRAY);
};

export const useAreaEntities = (areaId: string) => {
  return useRegistryStore((state) => state.entitiesByArea.get(areaId) ?? EMPTY_ARRAY);
};

export const useAreaDevices = (areaId: string) => {
  return useRegistryStore((state) => state.devicesByArea.get(areaId) ?? EMPTY_ARRAY);
};

export const useEntityToAreaMap = () => {
  return useRegistryStore((state) => state.entityToArea);
};

export const useFloorRegistry = (floorId: string) => {
  return useRegistryStore((state) => state.floorById.get(floorId));
};

export const useFloorAreas = (floorId: string) => {
  return useRegistryStore((state) => state.areasByFloor.get(floorId) ?? EMPTY_ARRAY);
};

export const useUnassignedAreas = () => {
  return useRegistryStore((state) =>
    state.areas.filter((a) => !a.floor_id).map((a) => a.area_id)
  );
};

// Get label usage counts for settings page
// Get label usage counts for settings page
export const useLabelUsageCounts = () => {
  const labels = useRegistryStore((s) => s.labels);
  const entities = useRegistryStore((s) => s.entities);
  const devices = useRegistryStore((s) => s.devices);
  const areas = useRegistryStore((s) => s.areas);

  return React.useMemo(() => {
    const counts: Record<string, { entities: number; devices: number; areas: number; total: number }> = {};

    labels.forEach((label) => {
      counts[label.label_id] = { entities: 0, devices: 0, areas: 0, total: 0 };
    });

    entities.forEach((e) => {
      e.labels?.forEach((labelId) => {
        const c = counts[labelId];
        if (c) {
          c.entities++;
          c.total++;
        }
      });
    });

    devices.forEach((d) => {
      d.labels?.forEach((labelId) => {
        const c = counts[labelId];
        if (c) {
          c.devices++;
          c.total++;
        }
      });
    });

    areas.forEach((a) => {
      a.labels?.forEach((labelId) => {
        const c = counts[labelId];
        if (c) {
          c.areas++;
          c.total++;
        }
      });
    });

    return counts;
  }, [labels, entities, devices, areas]);
};

// Get labels by IDs
export const useLabelsById = (labelIds: string[]) => {
  const labelById = useRegistryStore((s) => s.labelById);

  return React.useMemo(() =>
    labelIds
      .map((id) => labelById.get(id))
      .filter((l): l is LabelRegistryEntry => l !== undefined),
    [labelIds, labelById]
  );
};

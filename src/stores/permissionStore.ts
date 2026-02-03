import { create } from "zustand";
import type { Connection } from "home-assistant-js-websocket";
import { callService } from "@/lib/ha/services";
import type { HassEntity } from "@/types/ha";

// Permission levels matching HA Permission Manager addon
export type PermissionLevel = "denied" | "view" | "control" | "full";

// Resource types
export type ResourceType = "area" | "label" | "device" | "other";

// Entity prefix for Permission Manager addon
const PERM_ENTITY_PREFIX = "select.perm_";

// Resource type prefixes in friendly names
const RESOURCE_TYPE_PREFIXES: Record<string, ResourceType> = {
  "area_": "area",
  "label_": "label",
  "device_": "device",
};

// Level <-> Value mapping
const LEVEL_TO_VALUE: Record<PermissionLevel, string> = {
  denied: "0",
  view: "1",
  control: "2",
  full: "3",
};

const VALUE_TO_LEVEL: Record<string, PermissionLevel> = {
  "0": "denied",
  "1": "view",
  "2": "control",
  "3": "full",
};

// Permission entry parsed from HA entity
export interface PermissionEntry {
  entityId: string;
  userName: string;
  resourceName: string;      // Full resource name (e.g., "device_living_room")
  resourceType: ResourceType; // Parsed type (area, label, device, other)
  displayName: string;       // Human-readable name (e.g., "Living Room")
  level: PermissionLevel;
}

/**
 * Parse entity_id to extract resource type
 * Entity ID format: select.perm_{user}_{type}_{resource}
 * e.g., "select.perm_admin_area_ke_ting" -> "area"
 * e.g., "select.perm_admin_device_backup" -> "device"
 */
function parseResourceTypeFromEntityId(entityId: string): ResourceType {
  // Remove prefix "select.perm_"
  const withoutPrefix = entityId.slice(PERM_ENTITY_PREFIX.length);

  // Look for type keywords in the entity_id
  // Format: {user}_{type}_{resource}
  // We search for _area_, _label_, _device_ patterns
  for (const [prefix, type] of Object.entries(RESOURCE_TYPE_PREFIXES)) {
    const typeWord = prefix.slice(0, -1); // "device_" -> "device"
    // Check for _{type}_ pattern in the entity_id
    if (withoutPrefix.includes(`_${typeWord}_`)) {
      return type;
    }
  }

  return "other";
}

interface PermissionState {
  // Parsed from HA entities - no local persistence
  entries: PermissionEntry[];
  userNames: string[];
  resourceNames: string[];

  // HA connection for service calls
  connection: Connection | null;

  // Loading state
  isLoading: boolean;
  error: string | null;
}

interface PermissionActions {
  // Set connection
  setConnection: (connection: Connection | null) => void;

  // Load permissions from HA entities
  loadFromEntities: (entities: Record<string, HassEntity>) => void;

  // Get permission level for a user-resource pair
  getPermission: (userName: string, resourceName: string) => PermissionLevel;

  // Update permission (calls HA service)
  setPermission: (
    userName: string,
    resourceName: string,
    level: PermissionLevel
  ) => Promise<void>;

  // Real-time sync: update single entry from state change
  updateEntry: (entity: HassEntity) => void;

  // Real-time sync: remove entry when entity deleted
  removeEntry: (entityId: string) => void;

  // Subscribe to permission entity changes
  subscribeToChanges: (connection: Connection) => () => void;

  // Reset store
  reset: () => void;
}

type PermissionStore = PermissionState & PermissionActions;

const initialState: PermissionState = {
  entries: [],
  userNames: [],
  resourceNames: [],
  connection: null,
  isLoading: false,
  error: null,
};

/**
 * Parse a HA entity into a PermissionEntry
 * Entity ID format: select.perm_{user}_{type}_{resource}
 * Entity friendly_name format: "username - Display Name"
 */
function parsePermissionEntity(entity: HassEntity): PermissionEntry | null {
  if (!entity.entity_id.startsWith(PERM_ENTITY_PREFIX)) {
    return null;
  }

  const friendlyName = entity.attributes?.friendly_name;
  if (!friendlyName || typeof friendlyName !== "string") {
    console.warn(`Permission entity missing friendly_name: ${entity.entity_id}`);
    return null;
  }

  // Split "admin - Advanced SSH & Web Terminal" into ["admin", "Advanced SSH & Web Terminal"]
  const parts = friendlyName.split(" - ");
  if (parts.length !== 2) {
    console.warn(`Malformed permission entity friendly_name: ${friendlyName}`);
    return null;
  }

  const [userName, displayName] = parts;
  const trimmedUserName = userName.trim();
  const trimmedDisplayName = displayName.trim();

  // Parse resource type from entity_id
  const resourceType = parseResourceTypeFromEntityId(entity.entity_id);

  return {
    entityId: entity.entity_id,
    userName: trimmedUserName,
    resourceName: trimmedDisplayName, // Use display name as resource name for grouping
    resourceType,
    displayName: trimmedDisplayName,
    level: VALUE_TO_LEVEL[entity.state] ?? "denied",
  };
}

/**
 * Rebuild userNames and resourceNames from entries
 */
function rebuildNames(entries: PermissionEntry[]): {
  userNames: string[];
  resourceNames: string[];
} {
  const userSet = new Set<string>();
  const resourceSet = new Set<string>();

  entries.forEach((e) => {
    userSet.add(e.userName);
    resourceSet.add(e.resourceName);
  });

  return {
    userNames: Array.from(userSet).sort(),
    resourceNames: Array.from(resourceSet).sort(),
  };
}

export const usePermissionStore = create<PermissionStore>((set, get) => ({
  ...initialState,

  setConnection: (connection) => {
    set({ connection });
  },

  loadFromEntities: (entities) => {
    set({ isLoading: true, error: null });

    try {
      const entries: PermissionEntry[] = [];

      Object.values(entities).forEach((entity) => {
        const parsed = parsePermissionEntity(entity);
        if (parsed) {
          entries.push(parsed);
        }
      });

      const { userNames, resourceNames } = rebuildNames(entries);

      set({
        entries,
        userNames,
        resourceNames,
        isLoading: false,
      });

      console.log(`Loaded ${entries.length} permission entries from HA entities`);
    } catch (error) {
      console.error("Failed to load permissions from entities:", error);
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to load permissions",
      });
    }
  },

  getPermission: (userName, resourceName) => {
    const { entries } = get();
    const entry = entries.find(
      (e) => e.userName === userName && e.resourceName === resourceName
    );
    return entry?.level ?? "denied";
  },

  setPermission: async (userName, resourceName, level) => {
    const { entries, connection } = get();

    if (!connection) {
      console.warn("No HA connection available");
      return;
    }

    // Find matching entity
    const entry = entries.find(
      (e) => e.userName === userName && e.resourceName === resourceName
    );

    if (!entry) {
      console.warn(`No permission entity found for ${userName} - ${resourceName}`);
      return;
    }

    try {
      await callService(
        connection,
        "select",
        "select_option",
        { option: LEVEL_TO_VALUE[level] },
        { entity_id: entry.entityId }
      );
      console.log(`Updated permission: ${entry.entityId} = ${level}`);
      // Don't update local state - wait for state_changed event
    } catch (error) {
      console.error(`Failed to update permission ${entry.entityId}:`, error);
      throw error;
    }
  },

  updateEntry: (entity) => {
    const parsed = parsePermissionEntity(entity);
    if (!parsed) return;

    set((state) => {
      // Remove old entry if exists, add new one
      const entries = state.entries.filter((e) => e.entityId !== parsed.entityId);
      entries.push(parsed);

      const { userNames, resourceNames } = rebuildNames(entries);

      return { entries, userNames, resourceNames };
    });

    console.log(`Updated permission entry: ${parsed.entityId} = ${parsed.level}`);
  },

  removeEntry: (entityId) => {
    set((state) => {
      const entries = state.entries.filter((e) => e.entityId !== entityId);
      const { userNames, resourceNames } = rebuildNames(entries);

      return { entries, userNames, resourceNames };
    });

    console.log(`Removed permission entry: ${entityId}`);
  },

  subscribeToChanges: (connection) => {
    interface StateChangedEvent {
      event_type: string;
      data: {
        entity_id: string;
        new_state: HassEntity | null;
      };
    }

    const unsubscribePromise = connection.subscribeEvents((event: unknown) => {
      const stateEvent = event as StateChangedEvent;
      if (stateEvent.event_type !== "state_changed") return;

      const { entity_id, new_state } = stateEvent.data;

      // Only process permission entities
      if (!entity_id.startsWith(PERM_ENTITY_PREFIX)) return;

      if (new_state) {
        get().updateEntry(new_state);
      } else {
        get().removeEntry(entity_id);
      }
    }, "state_changed");

    // Return cleanup function
    return () => {
      unsubscribePromise.then((unsub) => unsub?.());
    };
  },

  reset: () => {
    set(initialState);
  },
}));

// Selector hooks for common use cases

export const usePermissionEntries = () => {
  return usePermissionStore((state) => state.entries);
};

export const usePermissionUsers = () => {
  return usePermissionStore((state) => state.userNames);
};

export const usePermissionResources = () => {
  return usePermissionStore((state) => state.resourceNames);
};

export const usePermissionLoading = () => {
  return usePermissionStore((state) => state.isLoading);
};

export const usePermissionError = () => {
  return usePermissionStore((state) => state.error);
};


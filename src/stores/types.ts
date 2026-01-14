/**
 * Enhanced Registry Types for Zustand Stores
 */

import type { Connection } from "home-assistant-js-websocket";

// Entity Registry Entry (from HA config/entity_registry/list)
export interface EntityRegistryEntry {
  entity_id: string;
  device_id: string | null;
  area_id: string | null;
  name: string | null;
  icon: string | null;
  platform: string;
  disabled_by: "user" | "integration" | "config_entry" | null;
  hidden_by: "user" | "integration" | null;
  entity_category: "config" | "diagnostic" | null;
  unique_id: string;
  config_entry_id: string | null;
  labels: string[];
  has_entity_name: boolean;
  original_name: string | null;
  translation_key: string | null;
}

// Device Registry Entry (from HA config/device_registry/list)
export interface DeviceRegistryEntry {
  id: string;
  name: string;
  name_by_user: string | null;
  area_id: string | null;
  manufacturer: string | null;
  model: string | null;
  sw_version: string | null;
  hw_version: string | null;
  serial_number: string | null;
  via_device_id: string | null;
  config_entries: string[];
  connections: [string, string][];
  identifiers: [string, string][];
  disabled_by: "user" | "integration" | "config_entry" | null;
  entry_type: "service" | null;
  configuration_url: string | null;
}

// Area Registry Entry (from HA config/area_registry/list)
export interface AreaRegistryEntry {
  area_id: string;
  name: string;
  picture: string | null;
  icon: string | null;
  floor_id: string | null;
  aliases: string[];
}

// Label Registry Entry (from HA config/label_registry/list)
export interface LabelRegistryEntry {
  label_id: string;
  name: string;
  color: string | null;
  icon: string | null;
  description: string | null;
}

// Floor Registry Entry (from HA config/floor_registry/list)
export interface FloorRegistryEntry {
  floor_id: string;
  name: string;
  level: number;
  icon: string | null;
  aliases: string[];
}

// History State from HA
export interface HistoryState {
  state: string;
  last_changed: string;
  last_updated: string;
  attributes: Record<string, unknown>;
}

// History Cache Entry
export interface HistoryCache {
  entityId: string;
  states: HistoryState[];
  startTime: string;
  endTime: string;
  fetchedAt: number;
}

// Registry Event from WebSocket
export interface RegistryEvent {
  event_type: string;
  data: {
    action: "create" | "update" | "remove";
    entity_id?: string;
    device_id?: string;
    area_id?: string;
    label_id?: string;
    floor_id?: string;
    changes?: Record<string, unknown>;
  };
}

// Entity Update Payload
export interface EntityUpdatePayload {
  name?: string | null;
  icon?: string | null;
  area_id?: string | null;
  disabled_by?: "user" | null;
  hidden_by?: "user" | null;
  new_entity_id?: string;
  labels?: string[];
}

// Device Update Payload
export interface DeviceUpdatePayload {
  name_by_user?: string | null;
  area_id?: string | null;
  disabled_by?: "user" | null;
}

// Registry Store Interface
export interface RegistryStore {
  // Data
  devices: DeviceRegistryEntry[];
  areas: AreaRegistryEntry[];
  entities: EntityRegistryEntry[];
  labels: LabelRegistryEntry[];
  floors: FloorRegistryEntry[];

  // Lookup maps
  entityById: Map<string, EntityRegistryEntry>;
  deviceById: Map<string, DeviceRegistryEntry>;
  areaById: Map<string, AreaRegistryEntry>;
  labelById: Map<string, LabelRegistryEntry>;
  floorById: Map<string, FloorRegistryEntry>;

  // Relationship maps
  entitiesByDevice: Map<string, string[]>;
  entitiesByArea: Map<string, string[]>;
  devicesByArea: Map<string, string[]>;
  areasByFloor: Map<string, string[]>;
  entityToArea: Map<string, string>;  // entity_id -> area_id (including inherited from device)

  // State
  isLoading: boolean;
  isSubscribed: boolean;
  error: string | null;

  // Actions
  fetchAll: (conn: Connection) => Promise<void>;
  subscribeToUpdates: (conn: Connection) => () => void;
  updateEntity: (conn: Connection, entityId: string, updates: EntityUpdatePayload) => Promise<void>;
  updateDevice: (conn: Connection, deviceId: string, updates: DeviceUpdatePayload) => Promise<void>;
  upsertEntity: (entity: EntityRegistryEntry) => void;
  upsertDevice: (device: DeviceRegistryEntry) => void;
  upsertArea: (area: AreaRegistryEntry) => void;
  removeEntity: (entityId: string) => void;
  removeDevice: (deviceId: string) => void;
  removeArea: (areaId: string) => void;
  debouncedRebuildMaps: () => void;
  rebuildMaps: () => void;
  reset: () => void;
}

// History Store Interface
export interface HistoryStore {
  cache: Map<string, HistoryCache>;
  loading: Set<string>;
  errors: Map<string, string>;
  defaultTimeRange: number; // hours
  cacheMaxAge: number; // milliseconds

  fetchHistory: (conn: Connection, entityId: string, hours?: number) => Promise<HistoryState[]>;
  clearCache: (entityId?: string) => void;
  isStale: (entityId: string) => boolean;
  reset: () => void;
}

// UI Store Interface
export type ModalType = "entity" | "device" | null;

export interface UIStore {
  activeModal: ModalType;
  selectedEntityId: string | null;
  selectedDeviceId: string | null;
  editingField: string | null;
  isEditing: boolean;

  openEntityModal: (entityId: string) => void;
  openDeviceModal: (deviceId: string) => void;
  closeModal: () => void;
  setEditingField: (field: string | null) => void;
  reset: () => void;
}

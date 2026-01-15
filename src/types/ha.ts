import type {
  HassEntities,
  HassEntity,
  Connection,
  Auth,
  HassConfig,
} from "home-assistant-js-websocket";

export type { HassEntities, HassEntity, Connection, Auth, HassConfig };

export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

export type HAErrorType = "auth" | "connection" | "timeout" | "cors" | "service";

export interface HAError {
  type: HAErrorType;
  message: string;
  details?: string;
  recoverable: boolean;
}

export interface HACredentials {
  url: string;
  token: string;
}

// Registry Types
export interface DeviceRegistryEntry {
  id: string;
  name: string;
  name_by_user: string | null;
  area_id: string | null;
  manufacturer: string | null;
  model: string | null;
  sw_version: string | null;
  hw_version: string | null;
  via_device_id: string | null;
  disabled_by: string | null;
  entry_type: string | null;
  identifiers: [string, string][];
  connections: [string, string][];
  configuration_url: string | null;
  labels: string[];
}

export interface AreaRegistryEntry {
  area_id: string;
  name: string;
  picture: string | null;
  icon: string | null;
  floor_id: string | null;
  aliases: string[];
  labels: string[];
}

export interface EntityRegistryEntry {
  entity_id: string;
  device_id: string | null;
  area_id: string | null;
  name: string | null;
  icon: string | null;
  platform: string;
  disabled_by: string | null;
  hidden_by: string | null;
  entity_category: string | null;
  has_entity_name: boolean;
  original_name: string | null;
  unique_id: string;
}

// Relationship Maps for O(1) lookups
export interface RegistryMaps {
  entityToDevice: Map<string, string>;
  deviceToArea: Map<string, string>;
  entityToArea: Map<string, string>;
  entitiesByArea: Map<string, string[]>;
  entitiesByDevice: Map<string, string[]>;
  devicesByArea: Map<string, string[]>;
}

// Extended HAContext State
export interface HAContextState {
  // Connection
  connection: Connection | null;
  status: ConnectionStatus;
  error: HAError | null;

  // Entity State
  entities: HassEntities;

  // Registry Data
  devices: DeviceRegistryEntry[];
  areas: AreaRegistryEntry[];
  entityRegistry: EntityRegistryEntry[];

  // Filtered Entity Collections
  scenes: HassEntity[];
  scripts: HassEntity[];
  automations: HassEntity[];

  // Relationship Maps
  registry: RegistryMaps;

  // HA Config
  config: HassConfig | null;

  // Actions
  connect: (url: string, token: string) => Promise<void>;
  disconnect: () => void;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
  clearError: () => void;
  retry: () => Promise<void>;
  refreshRegistry: () => Promise<void>;
}

// Entity domain types
export type EntityDomain =
  | "light"
  | "switch"
  | "sensor"
  | "binary_sensor"
  | "climate"
  | "media_player";

// Light specific attributes
export interface LightAttributes {
  brightness?: number;
  color_temp?: number;
  rgb_color?: [number, number, number];
  friendly_name?: string;
  supported_features?: number;
}

// Climate specific attributes
export interface ClimateAttributes {
  temperature?: number;
  current_temperature?: number;
  target_temp_high?: number;
  target_temp_low?: number;
  hvac_modes?: string[];
  hvac_action?: string;
  friendly_name?: string;
}

// Media player specific attributes
export interface MediaPlayerAttributes {
  media_title?: string;
  media_artist?: string;
  volume_level?: number;
  is_volume_muted?: boolean;
  media_content_type?: string;
  friendly_name?: string;
  supported_features?: number;
}

// Sensor attributes
export interface SensorAttributes {
  unit_of_measurement?: string;
  device_class?: string;
  friendly_name?: string;
  state_class?: string;
}

// Binary sensor attributes
export interface BinarySensorAttributes {
  device_class?: string;
  friendly_name?: string;
}

import type {
  HassEntities,
  HassEntity,
  Connection,
  Auth,
} from "home-assistant-js-websocket";

export type { HassEntities, HassEntity, Connection, Auth };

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

export interface HAContextState {
  connection: Connection | null;
  entities: HassEntities;
  status: ConnectionStatus;
  error: HAError | null;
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

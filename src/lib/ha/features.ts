/**
 * Home Assistant Supported Features Bitmask Constants
 * These match the constants defined in Home Assistant Core
 */

// Light Features
export const LightFeatures = {
  BRIGHTNESS: 1,
  COLOR_TEMP: 2,
  EFFECT: 4,
  FLASH: 8,
  COLOR: 16,
  TRANSITION: 32,
  WHITE_VALUE: 128,
} as const;

export type LightFeature = (typeof LightFeatures)[keyof typeof LightFeatures];

// Climate Features
export const ClimateFeatures = {
  TARGET_TEMPERATURE: 1,
  TARGET_TEMPERATURE_RANGE: 2,
  TARGET_HUMIDITY: 4,
  FAN_MODE: 8,
  PRESET_MODE: 16,
  SWING_MODE: 32,
  AUX_HEAT: 64,
} as const;

export type ClimateFeature = (typeof ClimateFeatures)[keyof typeof ClimateFeatures];

// Cover Features
export const CoverFeatures = {
  OPEN: 1,
  CLOSE: 2,
  SET_POSITION: 4,
  STOP: 8,
  OPEN_TILT: 16,
  CLOSE_TILT: 32,
  STOP_TILT: 64,
  SET_TILT_POSITION: 128,
} as const;

export type CoverFeature = (typeof CoverFeatures)[keyof typeof CoverFeatures];

// Media Player Features
export const MediaPlayerFeatures = {
  PAUSE: 1,
  SEEK: 2,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  PREVIOUS_TRACK: 16,
  NEXT_TRACK: 32,
  TURN_ON: 128,
  TURN_OFF: 256,
  PLAY_MEDIA: 512,
  VOLUME_STEP: 1024,
  SELECT_SOURCE: 2048,
  STOP: 4096,
  CLEAR_PLAYLIST: 8192,
  PLAY: 16384,
  SHUFFLE_SET: 32768,
  SELECT_SOUND_MODE: 65536,
  BROWSE_MEDIA: 131072,
  REPEAT_SET: 262144,
  GROUPING: 524288,
} as const;

export type MediaPlayerFeature = (typeof MediaPlayerFeatures)[keyof typeof MediaPlayerFeatures];

// Fan Features
export const FanFeatures = {
  SET_SPEED: 1,
  OSCILLATE: 2,
  DIRECTION: 4,
  PRESET_MODE: 8,
} as const;

export type FanFeature = (typeof FanFeatures)[keyof typeof FanFeatures];

// Vacuum Features
export const VacuumFeatures = {
  TURN_ON: 1,
  TURN_OFF: 2,
  PAUSE: 4,
  STOP: 8,
  RETURN_HOME: 16,
  FAN_SPEED: 32,
  BATTERY: 64,
  STATUS: 128,
  SEND_COMMAND: 256,
  LOCATE: 512,
  CLEAN_SPOT: 1024,
  MAP: 2048,
  STATE: 4096,
  START: 8192,
} as const;

export type VacuumFeature = (typeof VacuumFeatures)[keyof typeof VacuumFeatures];

// Lock Features
export const LockFeatures = {
  OPEN: 1,
} as const;

export type LockFeature = (typeof LockFeatures)[keyof typeof LockFeatures];

// Alarm Control Panel Features
export const AlarmFeatures = {
  ARM_HOME: 1,
  ARM_AWAY: 2,
  ARM_NIGHT: 4,
  TRIGGER: 8,
  ARM_CUSTOM_BYPASS: 16,
  ARM_VACATION: 32,
} as const;

export type AlarmFeature = (typeof AlarmFeatures)[keyof typeof AlarmFeatures];

// Water Heater Features
export const WaterHeaterFeatures = {
  TARGET_TEMPERATURE: 1,
  OPERATION_MODE: 2,
  AWAY_MODE: 4,
} as const;

export type WaterHeaterFeature = (typeof WaterHeaterFeatures)[keyof typeof WaterHeaterFeatures];

// Humidifier Features
export const HumidifierFeatures = {
  MODES: 1,
} as const;

export type HumidifierFeature = (typeof HumidifierFeatures)[keyof typeof HumidifierFeatures];

/**
 * Helper function to check if a feature is supported
 */
export function hasFeature(supportedFeatures: number, feature: number): boolean {
  return (supportedFeatures & feature) !== 0;
}

/**
 * Helper function to get all supported features as an array
 */
export function getFeatures<T extends Record<string, number>>(
  supportedFeatures: number,
  featureMap: T
): (keyof T)[] {
  return (Object.entries(featureMap) as [keyof T, number][])
    .filter(([, value]) => hasFeature(supportedFeatures, value))
    .map(([key]) => key);
}

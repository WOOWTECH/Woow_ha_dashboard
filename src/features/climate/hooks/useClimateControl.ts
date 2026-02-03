'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useClimateControl - HA Core compatible climate control hook
 *
 * Provides complete climate control logic matching HA Core behavior.
 * Includes feature detection, temperature ranges, and all HVAC modes.
 */

// HA Core ClimateEntityFeature flags
export enum ClimateEntityFeature {
  TARGET_TEMPERATURE = 1,
  TARGET_TEMPERATURE_RANGE = 2,
  TARGET_HUMIDITY = 4,
  FAN_MODE = 8,
  PRESET_MODE = 16,
  SWING_MODE = 32,
  AUX_HEAT = 64,
  TURN_OFF = 128,
  TURN_ON = 256,
}

// HA Core HVACMode enum
export enum HVACMode {
  OFF = 'off',
  HEAT = 'heat',
  COOL = 'cool',
  HEAT_COOL = 'heat_cool',
  AUTO = 'auto',
  DRY = 'dry',
  FAN_ONLY = 'fan_only',
}

export interface ClimateAttributes {
  friendly_name?: string;
  current_temperature?: number;
  temperature?: number;
  target_temp_high?: number;
  target_temp_low?: number;
  min_temp?: number;
  max_temp?: number;
  target_temp_step?: number;
  current_humidity?: number;
  humidity?: number;
  min_humidity?: number;
  max_humidity?: number;
  hvac_modes?: string[];
  hvac_action?: string;
  fan_modes?: string[];
  fan_mode?: string;
  preset_modes?: string[];
  preset_mode?: string;
  swing_modes?: string[];
  swing_mode?: string;
  supported_features?: number;
  unit_of_measurement?: string;
}

export interface UseClimateControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseClimateControlReturn {
  // State
  isUnavailable: boolean;
  hvacMode: string;
  hvacAction?: string;
  friendlyName: string;
  unit: string;

  // Temperature
  currentTemperature?: number;
  targetTemperature?: number;
  targetTempHigh?: number;
  targetTempLow?: number;
  minTemp: number;
  maxTemp: number;
  tempStep: number;

  // Humidity
  currentHumidity?: number;
  targetHumidity?: number;
  minHumidity: number;
  maxHumidity: number;

  // Mode options
  hvacModes: string[];
  fanModes: string[];
  currentFanMode?: string;
  presetModes: string[];
  currentPresetMode?: string;
  swingModes: string[];
  currentSwingMode?: string;

  // Feature flags
  supportsTargetTemp: boolean;
  supportsTargetTempRange: boolean;
  supportsTargetHumidity: boolean;
  supportsFanMode: boolean;
  supportsPresetMode: boolean;
  supportsSwingMode: boolean;
  supportsAuxHeat: boolean;
  supportsTurnOnOff: boolean;

  // Computed
  isRangeMode: boolean;
  isOff: boolean;

  // Actions
  setTemperature: (temperature: number) => Promise<void>;
  setTemperatureRange: (low: number, high: number) => Promise<void>;
  setHvacMode: (mode: string) => Promise<void>;
  setFanMode: (mode: string) => Promise<void>;
  setPresetMode: (mode: string) => Promise<void>;
  setSwingMode: (mode: string) => Promise<void>;
  setHumidity: (humidity: number) => Promise<void>;
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
}

function supportsFeature(features: number, feature: ClimateEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useClimateControl({
  entity,
  callService,
}: UseClimateControlOptions): UseClimateControlReturn {
  const attrs = entity?.attributes as ClimateAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const isUnavailable = entity?.state === 'unavailable';
  const hvacMode = entity?.state ?? HVACMode.OFF;
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Climate';
  const unit = attrs?.unit_of_measurement ?? '°C';

  // Feature flags
  const supportsTargetTemp = supportsFeature(supportedFeatures, ClimateEntityFeature.TARGET_TEMPERATURE);
  const supportsTargetTempRange = supportsFeature(supportedFeatures, ClimateEntityFeature.TARGET_TEMPERATURE_RANGE);
  const supportsTargetHumidity = supportsFeature(supportedFeatures, ClimateEntityFeature.TARGET_HUMIDITY);
  const supportsFanMode = supportsFeature(supportedFeatures, ClimateEntityFeature.FAN_MODE);
  const supportsPresetMode = supportsFeature(supportedFeatures, ClimateEntityFeature.PRESET_MODE);
  const supportsSwingMode = supportsFeature(supportedFeatures, ClimateEntityFeature.SWING_MODE);
  const supportsAuxHeat = supportsFeature(supportedFeatures, ClimateEntityFeature.AUX_HEAT);
  const supportsTurnOnOff = supportsFeature(supportedFeatures, ClimateEntityFeature.TURN_OFF) ||
    supportsFeature(supportedFeatures, ClimateEntityFeature.TURN_ON);

  // Computed values
  const isRangeMode = hvacMode === HVACMode.HEAT_COOL || hvacMode === HVACMode.AUTO;
  const isOff = hvacMode === HVACMode.OFF;

  // Mode arrays with defaults
  const hvacModes = useMemo(() => attrs?.hvac_modes ?? [], [attrs?.hvac_modes]);
  const fanModes = useMemo(() => attrs?.fan_modes ?? [], [attrs?.fan_modes]);
  const presetModes = useMemo(() => attrs?.preset_modes ?? [], [attrs?.preset_modes]);
  const swingModes = useMemo(() => attrs?.swing_modes ?? [], [attrs?.swing_modes]);

  // Actions
  const setTemperature = useCallback(
    async (temperature: number) => {
      if (!entity) return;
      await callService(
        'climate',
        'set_temperature',
        { temperature },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setTemperatureRange = useCallback(
    async (low: number, high: number) => {
      if (!entity) return;
      await callService(
        'climate',
        'set_temperature',
        { target_temp_low: low, target_temp_high: high },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setHvacMode = useCallback(
    async (mode: string) => {
      if (!entity) return;
      await callService(
        'climate',
        'set_hvac_mode',
        { hvac_mode: mode },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setFanMode = useCallback(
    async (mode: string) => {
      if (!entity) return;
      await callService(
        'climate',
        'set_fan_mode',
        { fan_mode: mode },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setPresetMode = useCallback(
    async (mode: string) => {
      if (!entity) return;
      await callService(
        'climate',
        'set_preset_mode',
        { preset_mode: mode },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setSwingMode = useCallback(
    async (mode: string) => {
      if (!entity) return;
      await callService(
        'climate',
        'set_swing_mode',
        { swing_mode: mode },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setHumidity = useCallback(
    async (humidity: number) => {
      if (!entity) return;
      await callService(
        'climate',
        'set_humidity',
        { humidity },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('climate', 'turn_on', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('climate', 'turn_off', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  return {
    // State
    isUnavailable,
    hvacMode,
    hvacAction: attrs?.hvac_action,
    friendlyName,
    unit,

    // Temperature
    currentTemperature: attrs?.current_temperature,
    targetTemperature: attrs?.temperature,
    targetTempHigh: attrs?.target_temp_high,
    targetTempLow: attrs?.target_temp_low,
    minTemp: attrs?.min_temp ?? 7,
    maxTemp: attrs?.max_temp ?? 35,
    tempStep: attrs?.target_temp_step ?? 0.5,

    // Humidity
    currentHumidity: attrs?.current_humidity,
    targetHumidity: attrs?.humidity,
    minHumidity: attrs?.min_humidity ?? 30,
    maxHumidity: attrs?.max_humidity ?? 99,

    // Mode options
    hvacModes,
    fanModes,
    currentFanMode: attrs?.fan_mode,
    presetModes,
    currentPresetMode: attrs?.preset_mode,
    swingModes,
    currentSwingMode: attrs?.swing_mode,

    // Feature flags
    supportsTargetTemp,
    supportsTargetTempRange,
    supportsTargetHumidity,
    supportsFanMode,
    supportsPresetMode,
    supportsSwingMode,
    supportsAuxHeat,
    supportsTurnOnOff,

    // Computed
    isRangeMode,
    isOff,

    // Actions
    setTemperature,
    setTemperatureRange,
    setHvacMode,
    setFanMode,
    setPresetMode,
    setSwingMode,
    setHumidity,
    turnOn,
    turnOff,
  };
}

export default useClimateControl;

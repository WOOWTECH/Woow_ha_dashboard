'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useWaterHeaterControl - HA Core compatible water heater control hook
 *
 * Provides complete water heater control logic matching HA Core behavior.
 * Includes toggle, temperature target, operation mode, and away mode control.
 */

// HA Core WaterHeaterEntityFeature flags
export enum WaterHeaterEntityFeature {
  TARGET_TEMPERATURE = 1,
  OPERATION_MODE = 2,
  AWAY_MODE = 4,
  ON_OFF = 8,
}

// Common water heater states
export enum WaterHeaterState {
  OFF = 'off',
  GAS = 'gas',
  ELECTRIC = 'electric',
  ECO = 'eco',
  PERFORMANCE = 'performance',
  HIGH_DEMAND = 'high_demand',
  HEAT_PUMP = 'heat_pump',
}

export interface WaterHeaterAttributes {
  friendly_name?: string;
  supported_features?: number;
  current_temperature?: number;
  temperature?: number;
  target_temp_high?: number;
  target_temp_low?: number;
  min_temp?: number;
  max_temp?: number;
  operation_mode?: string;
  operation_list?: string[];
  away_mode?: string;
  unit_of_measurement?: string;
}

export interface UseWaterHeaterControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseWaterHeaterControlReturn {
  // State
  state: string;
  isOn: boolean;
  isOff: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  currentTemperature?: number;
  targetTemperature?: number;
  minTemperature: number;
  maxTemperature: number;
  operationMode?: string;
  operationList: string[];
  isAwayMode: boolean;
  unit: string;

  // Feature flags
  supportsTargetTemperature: boolean;
  supportsOperationMode: boolean;
  supportsAwayMode: boolean;
  supportsOnOff: boolean;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  setTemperature: (temperature: number) => Promise<void>;
  setOperationMode: (operationMode: string) => Promise<void>;
  setAwayMode: (awayMode: boolean) => Promise<void>;
  toggleAwayMode: () => Promise<void>;
}

function supportsFeature(features: number, feature: WaterHeaterEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useWaterHeaterControl({
  entity,
  callService,
}: UseWaterHeaterControlOptions): UseWaterHeaterControlReturn {
  const attrs = entity?.attributes as WaterHeaterAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? WaterHeaterState.OFF;
  const isOn = state !== WaterHeaterState.OFF;
  const isOff = state === WaterHeaterState.OFF;
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Water Heater';

  // Temperature range
  const minTemperature = attrs?.min_temp ?? 30;
  const maxTemperature = attrs?.max_temp ?? 60;
  const unit = attrs?.unit_of_measurement ?? '°C';

  // Operation list
  const operationList = useMemo(() => attrs?.operation_list ?? [], [attrs?.operation_list]);

  // Away mode
  const isAwayMode = attrs?.away_mode === 'on';

  // Feature flags
  const supportsTargetTemperature = supportsFeature(supportedFeatures, WaterHeaterEntityFeature.TARGET_TEMPERATURE);
  const supportsOperationMode = supportsFeature(supportedFeatures, WaterHeaterEntityFeature.OPERATION_MODE);
  const supportsAwayMode = supportsFeature(supportedFeatures, WaterHeaterEntityFeature.AWAY_MODE);
  const supportsOnOff = supportsFeature(supportedFeatures, WaterHeaterEntityFeature.ON_OFF);

  // Actions
  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('water_heater', 'turn_on', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('water_heater', 'turn_off', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setTemperature = useCallback(
    async (temperature: number) => {
      if (!entity) return;
      await callService('water_heater', 'set_temperature', { temperature }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const setOperationMode = useCallback(
    async (operationMode: string) => {
      if (!entity) return;
      await callService('water_heater', 'set_operation_mode', { operation_mode: operationMode }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const setAwayMode = useCallback(
    async (awayMode: boolean) => {
      if (!entity) return;
      await callService('water_heater', 'set_away_mode', { away_mode: awayMode }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const toggleAwayMode = useCallback(async () => {
    await setAwayMode(!isAwayMode);
  }, [setAwayMode, isAwayMode]);

  return {
    // State
    state,
    isOn,
    isOff,
    isUnavailable,
    friendlyName,

    // Attributes
    currentTemperature: attrs?.current_temperature,
    targetTemperature: attrs?.temperature,
    minTemperature,
    maxTemperature,
    operationMode: attrs?.operation_mode,
    operationList,
    isAwayMode,
    unit,

    // Feature flags
    supportsTargetTemperature,
    supportsOperationMode,
    supportsAwayMode,
    supportsOnOff,

    // Actions
    turnOn,
    turnOff,
    setTemperature,
    setOperationMode,
    setAwayMode,
    toggleAwayMode,
  };
}

export default useWaterHeaterControl;

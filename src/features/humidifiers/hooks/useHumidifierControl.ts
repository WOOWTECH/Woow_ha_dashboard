'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useHumidifierControl - HA Core compatible humidifier control hook
 *
 * Provides complete humidifier control logic matching HA Core behavior.
 * Includes toggle, humidity target, and mode control.
 */

// HA Core HumidifierEntityFeature flags
export enum HumidifierEntityFeature {
  MODES = 1,
}

// HA Core HumidifierAction
export enum HumidifierAction {
  OFF = 'off',
  HUMIDIFYING = 'humidifying',
  DRYING = 'drying',
  IDLE = 'idle',
}

export interface HumidifierAttributes {
  friendly_name?: string;
  supported_features?: number;
  humidity?: number;
  target_humidity?: number;
  min_humidity?: number;
  max_humidity?: number;
  mode?: string;
  available_modes?: string[];
  action?: string;
  device_class?: string;
}

export interface UseHumidifierControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseHumidifierControlReturn {
  // State
  state: string;
  isOn: boolean;
  isOff: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  currentHumidity?: number;
  targetHumidity?: number;
  minHumidity: number;
  maxHumidity: number;
  mode?: string;
  availableModes: string[];
  action?: string;
  deviceClass?: string;

  // Feature flags
  supportsModes: boolean;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  toggle: () => Promise<void>;
  setHumidity: (humidity: number) => Promise<void>;
  setMode: (mode: string) => Promise<void>;
}

function supportsFeature(features: number, feature: HumidifierEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useHumidifierControl({
  entity,
  callService,
}: UseHumidifierControlOptions): UseHumidifierControlReturn {
  const attrs = entity?.attributes as HumidifierAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? 'off';
  const isOn = state === 'on';
  const isOff = state === 'off';
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Humidifier';

  // Humidity range
  const minHumidity = attrs?.min_humidity ?? 0;
  const maxHumidity = attrs?.max_humidity ?? 100;

  // Available modes
  const availableModes = useMemo(() => attrs?.available_modes ?? [], [attrs?.available_modes]);

  // Feature flags
  const supportsModes = supportsFeature(supportedFeatures, HumidifierEntityFeature.MODES);

  // Actions
  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('humidifier', 'turn_on', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('humidifier', 'turn_off', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    await callService('humidifier', 'toggle', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setHumidity = useCallback(
    async (humidity: number) => {
      if (!entity) return;
      await callService('humidifier', 'set_humidity', { humidity }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const setMode = useCallback(
    async (mode: string) => {
      if (!entity) return;
      await callService('humidifier', 'set_mode', { mode }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  return {
    // State
    state,
    isOn,
    isOff,
    isUnavailable,
    friendlyName,

    // Attributes
    currentHumidity: attrs?.humidity,
    targetHumidity: attrs?.target_humidity,
    minHumidity,
    maxHumidity,
    mode: attrs?.mode,
    availableModes,
    action: attrs?.action,
    deviceClass: attrs?.device_class,

    // Feature flags
    supportsModes,

    // Actions
    turnOn,
    turnOff,
    toggle,
    setHumidity,
    setMode,
  };
}

export default useHumidifierControl;

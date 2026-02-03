'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useFanControl - HA Core compatible fan control hook
 *
 * Provides complete fan control logic matching HA Core behavior.
 * Includes speed percentage, direction, oscillation, and preset modes.
 */

// HA Core FanEntityFeature flags
export enum FanEntityFeature {
  SET_SPEED = 1,
  OSCILLATE = 2,
  DIRECTION = 4,
  PRESET_MODE = 8,
}

export interface FanAttributes {
  friendly_name?: string;
  percentage?: number;
  percentage_step?: number;
  oscillating?: boolean;
  direction?: 'forward' | 'reverse';
  preset_mode?: string;
  preset_modes?: string[];
  supported_features?: number;
}

export interface UseFanControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseFanControlReturn {
  // State
  isOn: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Speed
  percentage?: number;
  percentageStep: number;

  // Direction & Oscillation
  direction?: 'forward' | 'reverse';
  oscillating?: boolean;

  // Preset modes
  presetMode?: string;
  presetModes: string[];

  // Feature flags
  supportsSpeed: boolean;
  supportsDirection: boolean;
  supportsOscillate: boolean;
  supportsPresetMode: boolean;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  toggle: () => Promise<void>;
  setPercentage: (percentage: number) => Promise<void>;
  setDirection: (direction: 'forward' | 'reverse') => Promise<void>;
  setOscillating: (oscillating: boolean) => Promise<void>;
  setPresetMode: (mode: string) => Promise<void>;
  increaseSpeed: () => Promise<void>;
  decreaseSpeed: () => Promise<void>;
}

function supportsFeature(features: number, feature: FanEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useFanControl({
  entity,
  callService,
}: UseFanControlOptions): UseFanControlReturn {
  const attrs = entity?.attributes as FanAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const isOn = entity?.state === 'on';
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Fan';
  const percentageStep = attrs?.percentage_step ?? 1;

  // Feature flags
  const supportsSpeed = supportsFeature(supportedFeatures, FanEntityFeature.SET_SPEED);
  const supportsDirection = supportsFeature(supportedFeatures, FanEntityFeature.DIRECTION);
  const supportsOscillate = supportsFeature(supportedFeatures, FanEntityFeature.OSCILLATE);
  const supportsPresetMode = supportsFeature(supportedFeatures, FanEntityFeature.PRESET_MODE);

  // Preset modes
  const presetModes = useMemo(() => attrs?.preset_modes ?? [], [attrs?.preset_modes]);

  // Actions
  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('fan', 'turn_on', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('fan', 'turn_off', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    await callService('fan', 'toggle', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setPercentage = useCallback(
    async (percentage: number) => {
      if (!entity) return;
      await callService(
        'fan',
        'set_percentage',
        { percentage },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setDirection = useCallback(
    async (direction: 'forward' | 'reverse') => {
      if (!entity) return;
      await callService(
        'fan',
        'set_direction',
        { direction },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setOscillating = useCallback(
    async (oscillating: boolean) => {
      if (!entity) return;
      await callService(
        'fan',
        'oscillate',
        { oscillating },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setPresetMode = useCallback(
    async (mode: string) => {
      if (!entity) return;
      await callService(
        'fan',
        'set_preset_mode',
        { preset_mode: mode },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const increaseSpeed = useCallback(async () => {
    if (!entity) return;
    await callService('fan', 'increase_speed', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const decreaseSpeed = useCallback(async () => {
    if (!entity) return;
    await callService('fan', 'decrease_speed', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  return {
    // State
    isOn,
    isUnavailable,
    friendlyName,

    // Speed
    percentage: attrs?.percentage,
    percentageStep,

    // Direction & Oscillation
    direction: attrs?.direction,
    oscillating: attrs?.oscillating,

    // Preset modes
    presetMode: attrs?.preset_mode,
    presetModes,

    // Feature flags
    supportsSpeed,
    supportsDirection,
    supportsOscillate,
    supportsPresetMode,

    // Actions
    turnOn,
    turnOff,
    toggle,
    setPercentage,
    setDirection,
    setOscillating,
    setPresetMode,
    increaseSpeed,
    decreaseSpeed,
  };
}

export default useFanControl;

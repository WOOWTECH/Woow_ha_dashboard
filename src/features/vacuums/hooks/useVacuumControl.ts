'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useVacuumControl - HA Core compatible vacuum control hook
 *
 * Provides complete vacuum control logic matching HA Core behavior.
 * Includes start, pause, stop, return home, locate, and fan speed control.
 */

// HA Core VacuumEntityFeature flags
export enum VacuumEntityFeature {
  TURN_ON = 1,
  TURN_OFF = 2,
  PAUSE = 4,
  STOP = 8,
  RETURN_HOME = 16,
  FAN_SPEED = 32,
  BATTERY = 64,
  STATUS = 128,
  SEND_COMMAND = 256,
  LOCATE = 512,
  CLEAN_SPOT = 1024,
  MAP = 2048,
  STATE = 4096,
  START = 8192,
}

// HA Core VacuumState
export enum VacuumState {
  CLEANING = 'cleaning',
  DOCKED = 'docked',
  PAUSED = 'paused',
  IDLE = 'idle',
  RETURNING = 'returning',
  ERROR = 'error',
  OFF = 'off',
}

export interface VacuumAttributes {
  friendly_name?: string;
  supported_features?: number;
  battery_level?: number;
  battery_icon?: string;
  fan_speed?: string;
  fan_speed_list?: string[];
  status?: string;
}

export interface UseVacuumControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseVacuumControlReturn {
  // State
  state: string;
  isCleaning: boolean;
  isDocked: boolean;
  isPaused: boolean;
  isIdle: boolean;
  isReturning: boolean;
  isError: boolean;
  isOff: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  batteryLevel?: number;
  fanSpeed?: string;
  fanSpeedList: string[];
  status?: string;

  // Feature flags
  supportsTurnOn: boolean;
  supportsTurnOff: boolean;
  supportsPause: boolean;
  supportsStop: boolean;
  supportsReturnHome: boolean;
  supportsFanSpeed: boolean;
  supportsBattery: boolean;
  supportsStatus: boolean;
  supportsSendCommand: boolean;
  supportsLocate: boolean;
  supportsCleanSpot: boolean;
  supportsMap: boolean;
  supportsState: boolean;
  supportsStart: boolean;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  start: () => Promise<void>;
  pause: () => Promise<void>;
  stop: () => Promise<void>;
  returnToBase: () => Promise<void>;
  locate: () => Promise<void>;
  cleanSpot: () => Promise<void>;
  setFanSpeed: (fanSpeed: string) => Promise<void>;
  sendCommand: (command: string, params?: Record<string, unknown>) => Promise<void>;
}

function supportsFeature(features: number, feature: VacuumEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useVacuumControl({
  entity,
  callService,
}: UseVacuumControlOptions): UseVacuumControlReturn {
  const attrs = entity?.attributes as VacuumAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? VacuumState.DOCKED;
  const isCleaning = state === VacuumState.CLEANING;
  const isDocked = state === VacuumState.DOCKED;
  const isPaused = state === VacuumState.PAUSED;
  const isIdle = state === VacuumState.IDLE;
  const isReturning = state === VacuumState.RETURNING;
  const isError = state === VacuumState.ERROR;
  const isOff = state === VacuumState.OFF;
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Vacuum';

  // Fan speed list
  const fanSpeedList = useMemo(() => attrs?.fan_speed_list ?? [], [attrs?.fan_speed_list]);

  // Feature flags
  const supportsTurnOn = supportsFeature(supportedFeatures, VacuumEntityFeature.TURN_ON);
  const supportsTurnOff = supportsFeature(supportedFeatures, VacuumEntityFeature.TURN_OFF);
  const supportsPause = supportsFeature(supportedFeatures, VacuumEntityFeature.PAUSE);
  const supportsStop = supportsFeature(supportedFeatures, VacuumEntityFeature.STOP);
  const supportsReturnHome = supportsFeature(supportedFeatures, VacuumEntityFeature.RETURN_HOME);
  const supportsFanSpeed = supportsFeature(supportedFeatures, VacuumEntityFeature.FAN_SPEED);
  const supportsBattery = supportsFeature(supportedFeatures, VacuumEntityFeature.BATTERY);
  const supportsStatus = supportsFeature(supportedFeatures, VacuumEntityFeature.STATUS);
  const supportsSendCommand = supportsFeature(supportedFeatures, VacuumEntityFeature.SEND_COMMAND);
  const supportsLocate = supportsFeature(supportedFeatures, VacuumEntityFeature.LOCATE);
  const supportsCleanSpot = supportsFeature(supportedFeatures, VacuumEntityFeature.CLEAN_SPOT);
  const supportsMap = supportsFeature(supportedFeatures, VacuumEntityFeature.MAP);
  const supportsState = supportsFeature(supportedFeatures, VacuumEntityFeature.STATE);
  const supportsStart = supportsFeature(supportedFeatures, VacuumEntityFeature.START);

  // Actions
  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'turn_on', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'turn_off', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const start = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'start', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const pause = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'pause', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const stop = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'stop', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const returnToBase = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'return_to_base', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const locate = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'locate', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const cleanSpot = useCallback(async () => {
    if (!entity) return;
    await callService('vacuum', 'clean_spot', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setFanSpeed = useCallback(
    async (fanSpeed: string) => {
      if (!entity) return;
      await callService('vacuum', 'set_fan_speed', { fan_speed: fanSpeed }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const sendCommand = useCallback(
    async (command: string, params?: Record<string, unknown>) => {
      if (!entity) return;
      await callService('vacuum', 'send_command', { command, params }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  return {
    // State
    state,
    isCleaning,
    isDocked,
    isPaused,
    isIdle,
    isReturning,
    isError,
    isOff,
    isUnavailable,
    friendlyName,

    // Attributes
    batteryLevel: attrs?.battery_level,
    fanSpeed: attrs?.fan_speed,
    fanSpeedList,
    status: attrs?.status,

    // Feature flags
    supportsTurnOn,
    supportsTurnOff,
    supportsPause,
    supportsStop,
    supportsReturnHome,
    supportsFanSpeed,
    supportsBattery,
    supportsStatus,
    supportsSendCommand,
    supportsLocate,
    supportsCleanSpot,
    supportsMap,
    supportsState,
    supportsStart,

    // Actions
    turnOn,
    turnOff,
    start,
    pause,
    stop,
    returnToBase,
    locate,
    cleanSpot,
    setFanSpeed,
    sendCommand,
  };
}

export default useVacuumControl;

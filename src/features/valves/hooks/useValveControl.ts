'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useValveControl - HA Core compatible valve control hook
 *
 * Provides complete valve control logic matching HA Core behavior.
 * Includes open, close, stop, and position control.
 */

// HA Core ValveEntityFeature flags
export enum ValveEntityFeature {
  OPEN = 1,
  CLOSE = 2,
  SET_POSITION = 4,
  STOP = 8,
}

// HA Core ValveState
export enum ValveState {
  OPEN = 'open',
  OPENING = 'opening',
  CLOSED = 'closed',
  CLOSING = 'closing',
}

// HA Core ValveDeviceClass
export enum ValveDeviceClass {
  WATER = 'water',
  GAS = 'gas',
}

export interface ValveAttributes {
  friendly_name?: string;
  supported_features?: number;
  current_position?: number;
  device_class?: string;
}

export interface UseValveControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseValveControlReturn {
  // State
  state: string;
  isOpen: boolean;
  isOpening: boolean;
  isClosed: boolean;
  isClosing: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  currentPosition?: number;
  deviceClass?: string;
  isWaterValve: boolean;
  isGasValve: boolean;

  // Feature flags
  supportsOpen: boolean;
  supportsClose: boolean;
  supportsSetPosition: boolean;
  supportsStop: boolean;

  // Actions
  open: () => Promise<void>;
  close: () => Promise<void>;
  stop: () => Promise<void>;
  toggle: () => Promise<void>;
  setPosition: (position: number) => Promise<void>;
}

function supportsFeature(features: number, feature: ValveEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useValveControl({
  entity,
  callService,
}: UseValveControlOptions): UseValveControlReturn {
  const attrs = entity?.attributes as ValveAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? ValveState.CLOSED;
  const isOpen = state === ValveState.OPEN;
  const isOpening = state === ValveState.OPENING;
  const isClosed = state === ValveState.CLOSED;
  const isClosing = state === ValveState.CLOSING;
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Valve';

  // Device class
  const deviceClass = attrs?.device_class;
  const isWaterValve = deviceClass === ValveDeviceClass.WATER;
  const isGasValve = deviceClass === ValveDeviceClass.GAS;

  // Feature flags
  const supportsOpen = supportsFeature(supportedFeatures, ValveEntityFeature.OPEN);
  const supportsClose = supportsFeature(supportedFeatures, ValveEntityFeature.CLOSE);
  const supportsSetPosition = supportsFeature(supportedFeatures, ValveEntityFeature.SET_POSITION);
  const supportsStop = supportsFeature(supportedFeatures, ValveEntityFeature.STOP);

  // Actions
  const open = useCallback(async () => {
    if (!entity) return;
    await callService('valve', 'open_valve', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const close = useCallback(async () => {
    if (!entity) return;
    await callService('valve', 'close_valve', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const stop = useCallback(async () => {
    if (!entity) return;
    await callService('valve', 'stop_valve', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    await callService('valve', 'toggle', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setPosition = useCallback(
    async (position: number) => {
      if (!entity) return;
      await callService('valve', 'set_valve_position', { position }, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  return {
    // State
    state,
    isOpen,
    isOpening,
    isClosed,
    isClosing,
    isUnavailable,
    friendlyName,

    // Attributes
    currentPosition: attrs?.current_position,
    deviceClass,
    isWaterValve,
    isGasValve,

    // Feature flags
    supportsOpen,
    supportsClose,
    supportsSetPosition,
    supportsStop,

    // Actions
    open,
    close,
    stop,
    toggle,
    setPosition,
  };
}

export default useValveControl;

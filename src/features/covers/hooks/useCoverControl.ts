'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useCoverControl - HA Core compatible cover control hook
 *
 * Provides complete cover control logic matching HA Core behavior.
 * Supports blinds, curtains, garage doors, and other cover types.
 */

// HA Core CoverEntityFeature flags
export enum CoverEntityFeature {
  OPEN = 1,
  CLOSE = 2,
  SET_POSITION = 4,
  STOP = 8,
  OPEN_TILT = 16,
  CLOSE_TILT = 32,
  STOP_TILT = 64,
  SET_TILT_POSITION = 128,
}

// HA Core CoverDeviceClass
export enum CoverDeviceClass {
  AWNING = 'awning',
  BLIND = 'blind',
  CURTAIN = 'curtain',
  DAMPER = 'damper',
  DOOR = 'door',
  GARAGE = 'garage',
  GATE = 'gate',
  SHADE = 'shade',
  SHUTTER = 'shutter',
  WINDOW = 'window',
}

export interface CoverAttributes {
  friendly_name?: string;
  device_class?: string;
  current_position?: number;
  current_tilt_position?: number;
  supported_features?: number;
}

export interface UseCoverControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseCoverControlReturn {
  // State
  isUnavailable: boolean;
  state: string;
  isOpen: boolean;
  isClosed: boolean;
  isOpening: boolean;
  isClosing: boolean;
  friendlyName: string;
  deviceClass?: string;

  // Position
  position?: number;
  tiltPosition?: number;

  // Feature flags
  supportsOpen: boolean;
  supportsClose: boolean;
  supportsStop: boolean;
  supportsSetPosition: boolean;
  supportsOpenTilt: boolean;
  supportsCloseTilt: boolean;
  supportsStopTilt: boolean;
  supportsSetTiltPosition: boolean;

  // Computed
  hasPositionControl: boolean;
  hasTiltControl: boolean;
  hasBasicControl: boolean;

  // Actions
  open: () => Promise<void>;
  close: () => Promise<void>;
  stop: () => Promise<void>;
  toggle: () => Promise<void>;
  setPosition: (position: number) => Promise<void>;
  openTilt: () => Promise<void>;
  closeTilt: () => Promise<void>;
  stopTilt: () => Promise<void>;
  setTiltPosition: (position: number) => Promise<void>;
}

function supportsFeature(features: number, feature: CoverEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useCoverControl({
  entity,
  callService,
}: UseCoverControlOptions): UseCoverControlReturn {
  const attrs = entity?.attributes as CoverAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const isUnavailable = entity?.state === 'unavailable';
  const state = entity?.state ?? 'unknown';
  const isOpen = state === 'open';
  const isClosed = state === 'closed';
  const isOpening = state === 'opening';
  const isClosing = state === 'closing';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Cover';

  // Feature flags
  const supportsOpen = supportsFeature(supportedFeatures, CoverEntityFeature.OPEN);
  const supportsClose = supportsFeature(supportedFeatures, CoverEntityFeature.CLOSE);
  const supportsStop = supportsFeature(supportedFeatures, CoverEntityFeature.STOP);
  const supportsSetPosition = supportsFeature(supportedFeatures, CoverEntityFeature.SET_POSITION);
  const supportsOpenTilt = supportsFeature(supportedFeatures, CoverEntityFeature.OPEN_TILT);
  const supportsCloseTilt = supportsFeature(supportedFeatures, CoverEntityFeature.CLOSE_TILT);
  const supportsStopTilt = supportsFeature(supportedFeatures, CoverEntityFeature.STOP_TILT);
  const supportsSetTiltPosition = supportsFeature(supportedFeatures, CoverEntityFeature.SET_TILT_POSITION);

  // Computed
  const hasPositionControl = supportsSetPosition;
  const hasTiltControl = supportsSetTiltPosition || supportsOpenTilt || supportsCloseTilt;
  const hasBasicControl = supportsOpen || supportsClose;

  // Actions
  const open = useCallback(async () => {
    if (!entity) return;
    await callService('cover', 'open_cover', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const close = useCallback(async () => {
    if (!entity) return;
    await callService('cover', 'close_cover', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const stop = useCallback(async () => {
    if (!entity) return;
    await callService('cover', 'stop_cover', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    await callService('cover', 'toggle', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setPosition = useCallback(
    async (position: number) => {
      if (!entity) return;
      await callService(
        'cover',
        'set_cover_position',
        { position },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const openTilt = useCallback(async () => {
    if (!entity) return;
    await callService('cover', 'open_cover_tilt', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const closeTilt = useCallback(async () => {
    if (!entity) return;
    await callService('cover', 'close_cover_tilt', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const stopTilt = useCallback(async () => {
    if (!entity) return;
    await callService('cover', 'stop_cover_tilt', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setTiltPosition = useCallback(
    async (position: number) => {
      if (!entity) return;
      await callService(
        'cover',
        'set_cover_tilt_position',
        { tilt_position: position },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  return {
    // State
    isUnavailable,
    state,
    isOpen,
    isClosed,
    isOpening,
    isClosing,
    friendlyName,
    deviceClass: attrs?.device_class,

    // Position
    position: attrs?.current_position,
    tiltPosition: attrs?.current_tilt_position,

    // Feature flags
    supportsOpen,
    supportsClose,
    supportsStop,
    supportsSetPosition,
    supportsOpenTilt,
    supportsCloseTilt,
    supportsStopTilt,
    supportsSetTiltPosition,

    // Computed
    hasPositionControl,
    hasTiltControl,
    hasBasicControl,

    // Actions
    open,
    close,
    stop,
    toggle,
    setPosition,
    openTilt,
    closeTilt,
    stopTilt,
    setTiltPosition,
  };
}

export default useCoverControl;

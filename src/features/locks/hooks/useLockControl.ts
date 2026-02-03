'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useLockControl - HA Core compatible lock control hook
 *
 * Provides complete lock control logic matching HA Core behavior.
 * Includes lock, unlock, and open actions.
 */

// HA Core LockEntityFeature flags
export enum LockEntityFeature {
  OPEN = 1,
}

// HA Core LockState
export enum LockState {
  LOCKED = 'locked',
  UNLOCKED = 'unlocked',
  LOCKING = 'locking',
  UNLOCKING = 'unlocking',
  JAMMED = 'jammed',
  OPENING = 'opening',
  OPEN = 'open',
}

export interface LockAttributes {
  friendly_name?: string;
  supported_features?: number;
  code_format?: string;
  changed_by?: string;
}

export interface UseLockControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseLockControlReturn {
  // State
  state: string;
  isLocked: boolean;
  isUnlocked: boolean;
  isLocking: boolean;
  isUnlocking: boolean;
  isJammed: boolean;
  isOpening: boolean;
  isOpen: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  codeFormat?: string;
  changedBy?: string;

  // Feature flags
  supportsOpen: boolean;

  // Actions
  lock: (code?: string) => Promise<void>;
  unlock: (code?: string) => Promise<void>;
  open: (code?: string) => Promise<void>;
}

function supportsFeature(features: number, feature: LockEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useLockControl({
  entity,
  callService,
}: UseLockControlOptions): UseLockControlReturn {
  const attrs = entity?.attributes as LockAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? LockState.LOCKED;
  const isLocked = state === LockState.LOCKED;
  const isUnlocked = state === LockState.UNLOCKED;
  const isLocking = state === LockState.LOCKING;
  const isUnlocking = state === LockState.UNLOCKING;
  const isJammed = state === LockState.JAMMED;
  const isOpening = state === LockState.OPENING;
  const isOpen = state === LockState.OPEN;
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Lock';

  // Feature flags
  const supportsOpen = supportsFeature(supportedFeatures, LockEntityFeature.OPEN);

  // Actions
  const lock = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code) data.code = code;
      await callService('lock', 'lock', data, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const unlock = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code) data.code = code;
      await callService('lock', 'unlock', data, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const open = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code) data.code = code;
      await callService('lock', 'open', data, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  return {
    // State
    state,
    isLocked,
    isUnlocked,
    isLocking,
    isUnlocking,
    isJammed,
    isOpening,
    isOpen,
    isUnavailable,
    friendlyName,

    // Attributes
    codeFormat: attrs?.code_format,
    changedBy: attrs?.changed_by,

    // Feature flags
    supportsOpen,

    // Actions
    lock,
    unlock,
    open,
  };
}

export default useLockControl;

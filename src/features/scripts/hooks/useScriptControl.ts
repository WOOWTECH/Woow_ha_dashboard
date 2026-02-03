'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';
import { getRelativeTime } from '@/lib/dateUtils';

/**
 * useScriptControl - HA Core compatible script control hook
 *
 * Provides script control logic matching HA Core behavior.
 * Scripts can be executed, with optional variables passed in.
 */

export interface ScriptAttributes {
  friendly_name?: string;
  last_triggered?: string;
  current?: number;
  mode?: 'single' | 'restart' | 'queued' | 'parallel';
  max?: number;
}

export interface UseScriptControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseScriptControlReturn {
  // State
  state: string;
  isOn: boolean;
  isOff: boolean;
  isRunning: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  lastTriggered?: string;
  lastTriggeredRelative: string;
  currentRuns?: number;
  mode?: string;
  maxRuns?: number;

  // Actions
  turnOn: (variables?: Record<string, unknown>) => Promise<void>;
  turnOff: () => Promise<void>;
  toggle: () => Promise<void>;
}

export function useScriptControl({
  entity,
  callService,
}: UseScriptControlOptions): UseScriptControlReturn {
  const attrs = entity?.attributes as ScriptAttributes | undefined;

  // State values
  const state = entity?.state ?? 'off';
  const isOn = state === 'on';
  const isOff = state === 'off';
  const isRunning = isOn;
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Script';

  // Attributes
  const lastTriggered = attrs?.last_triggered;
  const lastTriggeredRelative = getRelativeTime(lastTriggered);

  // Actions with error handling
  const turnOn = useCallback(async (variables?: Record<string, unknown>) => {
    if (!entity) return;
    try {
      await callService('script', 'turn_on', variables ?? {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to run script:', error);
      throw error;
    }
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('script', 'turn_off', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to stop script:', error);
      throw error;
    }
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('script', 'toggle', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to toggle script:', error);
      throw error;
    }
  }, [entity, callService]);

  return {
    // State
    state,
    isOn,
    isOff,
    isRunning,
    isUnavailable,
    friendlyName,

    // Attributes
    lastTriggered,
    lastTriggeredRelative,
    currentRuns: attrs?.current,
    mode: attrs?.mode,
    maxRuns: attrs?.max,

    // Actions
    turnOn,
    turnOff,
    toggle,
  };
}

export default useScriptControl;

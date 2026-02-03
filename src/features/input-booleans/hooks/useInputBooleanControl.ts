'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useInputBooleanControl - HA Core compatible input boolean control hook
 *
 * Provides input boolean control logic matching HA Core behavior.
 * Input booleans are user-defined on/off states that can be toggled.
 */

export interface InputBooleanAttributes {
  friendly_name?: string;
  icon?: string;
  editable?: boolean;
}

export interface UseInputBooleanControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseInputBooleanControlReturn {
  // State
  state: string;
  isOn: boolean;
  isOff: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  icon?: string;
  editable?: boolean;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  toggle: () => Promise<void>;
}

export function useInputBooleanControl({
  entity,
  callService,
}: UseInputBooleanControlOptions): UseInputBooleanControlReturn {
  const attrs = entity?.attributes as InputBooleanAttributes | undefined;

  // State values
  const state = entity?.state ?? 'off';
  const isOn = state === 'on';
  const isOff = state === 'off';
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Input Boolean';

  // Actions with error handling
  const turnOn = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_boolean', 'turn_on', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to turn on input boolean:', error);
      throw error;
    }
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_boolean', 'turn_off', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to turn off input boolean:', error);
      throw error;
    }
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_boolean', 'toggle', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to toggle input boolean:', error);
      throw error;
    }
  }, [entity, callService]);

  return {
    // State
    state,
    isOn,
    isOff,
    isUnavailable,
    friendlyName,

    // Attributes
    icon: attrs?.icon,
    editable: attrs?.editable,

    // Actions
    turnOn,
    turnOff,
    toggle,
  };
}

export default useInputBooleanControl;

'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';
import { getRelativeTime } from '@/lib/dateUtils';

/**
 * useAutomationControl - HA Core compatible automation control hook
 *
 * Provides automation control logic matching HA Core behavior.
 * Automations can be enabled/disabled and triggered manually.
 */

export interface AutomationAttributes {
  friendly_name?: string;
  last_triggered?: string;
  current?: number;
  id?: string;
  mode?: 'single' | 'restart' | 'queued' | 'parallel';
  max?: number;
}

export interface UseAutomationControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseAutomationControlReturn {
  // State
  state: string;
  isOn: boolean;
  isOff: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  lastTriggered?: string;
  lastTriggeredRelative: string;
  currentRuns?: number;
  mode?: string;
  maxRuns?: number;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  toggle: () => Promise<void>;
  trigger: (skipConditions?: boolean) => Promise<void>;
}

export function useAutomationControl({
  entity,
  callService,
}: UseAutomationControlOptions): UseAutomationControlReturn {
  const attrs = entity?.attributes as AutomationAttributes | undefined;

  // State values
  const state = entity?.state ?? 'off';
  const isOn = state === 'on';
  const isOff = state === 'off';
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Automation';

  // Attributes
  const lastTriggered = attrs?.last_triggered;
  const lastTriggeredRelative = getRelativeTime(lastTriggered);

  // Actions with error handling
  const turnOn = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('automation', 'turn_on', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to turn on automation:', error);
      throw error;
    }
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('automation', 'turn_off', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to turn off automation:', error);
      throw error;
    }
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('automation', 'toggle', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to toggle automation:', error);
      throw error;
    }
  }, [entity, callService]);

  const trigger = useCallback(async (skipConditions = false) => {
    if (!entity) return;
    try {
      const data: Record<string, unknown> = {};
      if (skipConditions) {
        data.skip_condition = true;
      }
      await callService('automation', 'trigger', data, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to trigger automation:', error);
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
    lastTriggered,
    lastTriggeredRelative,
    currentRuns: attrs?.current,
    mode: attrs?.mode,
    maxRuns: attrs?.max,

    // Actions
    turnOn,
    turnOff,
    toggle,
    trigger,
  };
}

export default useAutomationControl;

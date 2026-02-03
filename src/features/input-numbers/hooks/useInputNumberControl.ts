'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useInputNumberControl - HA Core compatible input number control hook
 *
 * Provides input number control logic matching HA Core behavior.
 * Input numbers allow users to set numeric values within a range.
 */

export interface InputNumberAttributes {
  friendly_name?: string;
  icon?: string;
  min?: number;
  max?: number;
  step?: number;
  mode?: 'slider' | 'box';
  unit_of_measurement?: string;
  editable?: boolean;
}

export interface UseInputNumberControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseInputNumberControlReturn {
  // State
  state: string;
  value: number;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  min: number;
  max: number;
  step: number;
  mode: 'slider' | 'box';
  unitOfMeasurement?: string;
  icon?: string;
  editable?: boolean;

  // Computed
  percentage: number;

  // Actions
  setValue: (value: number) => Promise<void>;
  increment: () => Promise<void>;
  decrement: () => Promise<void>;
}

export function useInputNumberControl({
  entity,
  callService,
}: UseInputNumberControlOptions): UseInputNumberControlReturn {
  const attrs = entity?.attributes as InputNumberAttributes | undefined;

  // State values
  const state = entity?.state ?? '0';
  const value = parseFloat(state) || 0;
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Input Number';

  // Attributes with defaults
  const min = attrs?.min ?? 0;
  const max = attrs?.max ?? 100;
  const step = attrs?.step ?? 1;
  const mode = attrs?.mode ?? 'slider';

  // Computed percentage
  const percentage = max !== min ? ((value - min) / (max - min)) * 100 : 0;

  // Actions with error handling
  const setValue = useCallback(async (newValue: number) => {
    if (!entity) return;
    try {
      // Clamp value to range
      const clampedValue = Math.min(Math.max(newValue, min), max);
      await callService('input_number', 'set_value', { value: clampedValue }, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to set input number value:', error);
      throw error;
    }
  }, [entity, callService, min, max]);

  const increment = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_number', 'increment', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to increment input number:', error);
      throw error;
    }
  }, [entity, callService]);

  const decrement = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_number', 'decrement', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to decrement input number:', error);
      throw error;
    }
  }, [entity, callService]);

  return {
    // State
    state,
    value,
    isUnavailable,
    friendlyName,

    // Attributes
    min,
    max,
    step,
    mode,
    unitOfMeasurement: attrs?.unit_of_measurement,
    icon: attrs?.icon,
    editable: attrs?.editable,

    // Computed
    percentage,

    // Actions
    setValue,
    increment,
    decrement,
  };
}

export default useInputNumberControl;

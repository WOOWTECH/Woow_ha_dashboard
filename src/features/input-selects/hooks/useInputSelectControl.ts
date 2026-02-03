'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useInputSelectControl - HA Core compatible input select control hook
 *
 * Provides input select control logic matching HA Core behavior.
 * Input selects allow users to choose from a list of predefined options.
 */

export interface InputSelectAttributes {
  friendly_name?: string;
  icon?: string;
  options?: string[];
  editable?: boolean;
}

export interface UseInputSelectControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseInputSelectControlReturn {
  // State
  state: string;
  currentOption: string;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  options: string[];
  icon?: string;
  editable?: boolean;

  // Actions
  selectOption: (option: string) => Promise<void>;
  selectFirst: () => Promise<void>;
  selectLast: () => Promise<void>;
  selectNext: () => Promise<void>;
  selectPrevious: () => Promise<void>;
}

export function useInputSelectControl({
  entity,
  callService,
}: UseInputSelectControlOptions): UseInputSelectControlReturn {
  const attrs = entity?.attributes as InputSelectAttributes | undefined;

  // State values
  const state = entity?.state ?? '';
  const currentOption = state;
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Input Select';

  // Options
  const options = attrs?.options ?? [];

  // Actions with error handling
  const selectOption = useCallback(async (option: string) => {
    if (!entity) return;
    try {
      await callService('input_select', 'select_option', { option }, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to select option:', error);
      throw error;
    }
  }, [entity, callService]);

  const selectFirst = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_select', 'select_first', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to select first option:', error);
      throw error;
    }
  }, [entity, callService]);

  const selectLast = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_select', 'select_last', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to select last option:', error);
      throw error;
    }
  }, [entity, callService]);

  const selectNext = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_select', 'select_next', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to select next option:', error);
      throw error;
    }
  }, [entity, callService]);

  const selectPrevious = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('input_select', 'select_previous', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to select previous option:', error);
      throw error;
    }
  }, [entity, callService]);

  return {
    // State
    state,
    currentOption,
    isUnavailable,
    friendlyName,

    // Attributes
    options,
    icon: attrs?.icon,
    editable: attrs?.editable,

    // Actions
    selectOption,
    selectFirst,
    selectLast,
    selectNext,
    selectPrevious,
  };
}

export default useInputSelectControl;

'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useSwitchControl - HA Core compatible switch control hook
 *
 * Provides consistent switch control logic matching HA Core behavior.
 * Supports switch, input_boolean, and fan domains.
 */

export interface SwitchAttributes {
  friendly_name?: string;
  device_class?: string;
  icon?: string;
}

export interface UseSwitchControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseSwitchControlReturn {
  /** Current on/off state */
  isOn: boolean;
  /** Entity is unavailable */
  isUnavailable: boolean;
  /** Entity domain (switch, input_boolean, fan) */
  domain: string;
  /** Device class for icon selection */
  deviceClass?: string;
  /** Friendly name */
  friendlyName: string;
  /** Toggle the switch */
  toggle: () => Promise<void>;
  /** Turn on */
  turnOn: () => Promise<void>;
  /** Turn off */
  turnOff: () => Promise<void>;
}

export function useSwitchControl({
  entity,
  callService,
}: UseSwitchControlOptions): UseSwitchControlReturn {
  const attrs = entity?.attributes as SwitchAttributes | undefined;

  const domain = useMemo(() => {
    if (!entity) return 'switch';
    return entity.entity_id.split('.')[0];
  }, [entity]);

  const isOn = entity?.state === 'on';
  const isUnavailable = entity?.state === 'unavailable';

  const friendlyName = useMemo(() => {
    return attrs?.friendly_name ?? entity?.entity_id ?? 'Switch';
  }, [attrs?.friendly_name, entity?.entity_id]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    await callService(domain, 'toggle', undefined, {
      entity_id: entity.entity_id,
    });
  }, [entity, domain, callService]);

  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService(domain, 'turn_on', undefined, {
      entity_id: entity.entity_id,
    });
  }, [entity, domain, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService(domain, 'turn_off', undefined, {
      entity_id: entity.entity_id,
    });
  }, [entity, domain, callService]);

  return {
    isOn,
    isUnavailable,
    domain,
    deviceClass: attrs?.device_class,
    friendlyName,
    toggle,
    turnOn,
    turnOff,
  };
}

export default useSwitchControl;

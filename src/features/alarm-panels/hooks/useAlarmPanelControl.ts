'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useAlarmPanelControl - HA Core compatible alarm control panel hook
 *
 * Provides complete alarm control panel logic matching HA Core behavior.
 * Includes arm/disarm, trigger, and code input handling.
 */

// HA Core AlarmControlPanelEntityFeature flags
export enum AlarmControlPanelEntityFeature {
  ARM_HOME = 1,
  ARM_AWAY = 2,
  ARM_NIGHT = 4,
  TRIGGER = 8,
  ARM_CUSTOM_BYPASS = 16,
  ARM_VACATION = 32,
}

// HA Core AlarmControlPanelState
export enum AlarmControlPanelState {
  DISARMED = 'disarmed',
  ARMED_HOME = 'armed_home',
  ARMED_AWAY = 'armed_away',
  ARMED_NIGHT = 'armed_night',
  ARMED_VACATION = 'armed_vacation',
  ARMED_CUSTOM_BYPASS = 'armed_custom_bypass',
  ARMING = 'arming',
  PENDING = 'pending',
  TRIGGERED = 'triggered',
}

// Code format types
export enum AlarmCodeFormat {
  TEXT = 'text',
  NUMBER = 'number',
}

export interface AlarmPanelAttributes {
  friendly_name?: string;
  supported_features?: number;
  code_format?: string;
  code_arm_required?: boolean;
  changed_by?: string;
}

export interface UseAlarmPanelControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseAlarmPanelControlReturn {
  // State
  state: string;
  isDisarmed: boolean;
  isArmed: boolean;
  isArmedHome: boolean;
  isArmedAway: boolean;
  isArmedNight: boolean;
  isArmedVacation: boolean;
  isArmedCustomBypass: boolean;
  isArming: boolean;
  isPending: boolean;
  isTriggered: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  codeFormat?: string;
  codeArmRequired?: boolean;
  changedBy?: string;
  requiresCode: boolean;

  // Feature flags
  supportsArmHome: boolean;
  supportsArmAway: boolean;
  supportsArmNight: boolean;
  supportsArmVacation: boolean;
  supportsArmCustomBypass: boolean;
  supportsTrigger: boolean;

  // Actions
  disarm: (code?: string) => Promise<void>;
  armHome: (code?: string) => Promise<void>;
  armAway: (code?: string) => Promise<void>;
  armNight: (code?: string) => Promise<void>;
  armVacation: (code?: string) => Promise<void>;
  armCustomBypass: (code?: string) => Promise<void>;
  trigger: (code?: string) => Promise<void>;
}

function supportsFeature(features: number, feature: AlarmControlPanelEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useAlarmPanelControl({
  entity,
  callService,
}: UseAlarmPanelControlOptions): UseAlarmPanelControlReturn {
  const attrs = entity?.attributes as AlarmPanelAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? AlarmControlPanelState.DISARMED;
  const isDisarmed = state === AlarmControlPanelState.DISARMED;
  const isArmedHome = state === AlarmControlPanelState.ARMED_HOME;
  const isArmedAway = state === AlarmControlPanelState.ARMED_AWAY;
  const isArmedNight = state === AlarmControlPanelState.ARMED_NIGHT;
  const isArmedVacation = state === AlarmControlPanelState.ARMED_VACATION;
  const isArmedCustomBypass = state === AlarmControlPanelState.ARMED_CUSTOM_BYPASS;
  const isArmed = isArmedHome || isArmedAway || isArmedNight || isArmedVacation || isArmedCustomBypass;
  const isArming = state === AlarmControlPanelState.ARMING;
  const isPending = state === AlarmControlPanelState.PENDING;
  const isTriggered = state === AlarmControlPanelState.TRIGGERED;
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Alarm Panel';

  // Code requirements
  const codeFormat = attrs?.code_format;
  const codeArmRequired = attrs?.code_arm_required;
  const requiresCode = !!codeFormat;

  // Feature flags
  const supportsArmHome = supportsFeature(supportedFeatures, AlarmControlPanelEntityFeature.ARM_HOME);
  const supportsArmAway = supportsFeature(supportedFeatures, AlarmControlPanelEntityFeature.ARM_AWAY);
  const supportsArmNight = supportsFeature(supportedFeatures, AlarmControlPanelEntityFeature.ARM_NIGHT);
  const supportsArmVacation = supportsFeature(supportedFeatures, AlarmControlPanelEntityFeature.ARM_VACATION);
  const supportsArmCustomBypass = supportsFeature(supportedFeatures, AlarmControlPanelEntityFeature.ARM_CUSTOM_BYPASS);
  const supportsTrigger = supportsFeature(supportedFeatures, AlarmControlPanelEntityFeature.TRIGGER);

  // Actions
  const disarm = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code) data.code = code;
      await callService('alarm_control_panel', 'alarm_disarm', data, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  const armHome = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code && codeArmRequired) data.code = code;
      await callService('alarm_control_panel', 'alarm_arm_home', data, { entity_id: entity.entity_id });
    },
    [entity, callService, codeArmRequired]
  );

  const armAway = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code && codeArmRequired) data.code = code;
      await callService('alarm_control_panel', 'alarm_arm_away', data, { entity_id: entity.entity_id });
    },
    [entity, callService, codeArmRequired]
  );

  const armNight = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code && codeArmRequired) data.code = code;
      await callService('alarm_control_panel', 'alarm_arm_night', data, { entity_id: entity.entity_id });
    },
    [entity, callService, codeArmRequired]
  );

  const armVacation = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code && codeArmRequired) data.code = code;
      await callService('alarm_control_panel', 'alarm_arm_vacation', data, { entity_id: entity.entity_id });
    },
    [entity, callService, codeArmRequired]
  );

  const armCustomBypass = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code && codeArmRequired) data.code = code;
      await callService('alarm_control_panel', 'alarm_arm_custom_bypass', data, { entity_id: entity.entity_id });
    },
    [entity, callService, codeArmRequired]
  );

  const trigger = useCallback(
    async (code?: string) => {
      if (!entity) return;
      const data: Record<string, unknown> = {};
      if (code) data.code = code;
      await callService('alarm_control_panel', 'alarm_trigger', data, { entity_id: entity.entity_id });
    },
    [entity, callService]
  );

  return {
    // State
    state,
    isDisarmed,
    isArmed,
    isArmedHome,
    isArmedAway,
    isArmedNight,
    isArmedVacation,
    isArmedCustomBypass,
    isArming,
    isPending,
    isTriggered,
    isUnavailable,
    friendlyName,

    // Attributes
    codeFormat,
    codeArmRequired,
    changedBy: attrs?.changed_by,
    requiresCode,

    // Feature flags
    supportsArmHome,
    supportsArmAway,
    supportsArmNight,
    supportsArmVacation,
    supportsArmCustomBypass,
    supportsTrigger,

    // Actions
    disarm,
    armHome,
    armAway,
    armNight,
    armVacation,
    armCustomBypass,
    trigger,
  };
}

export default useAlarmPanelControl;

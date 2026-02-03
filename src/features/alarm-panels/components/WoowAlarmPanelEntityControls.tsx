'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useAlarmPanelControl, AlarmControlPanelState } from '../hooks/useAlarmPanelControl';

/**
 * WoowAlarmPanelEntityControls - HA Core compatible alarm panel controls
 *
 * This component matches the structure of HA Core's more-info-alarm_control_panel:
 * 1. State header with status indicator
 * 2. Code input (if required)
 * 3. Disarm button (when armed/triggered)
 * 4. Arm mode buttons (when disarmed)
 * 5. Trigger button (for testing)
 */

// SVG Icons for alarm controls
const ShieldIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1Z" />
  </svg>
);

const ShieldOffIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7Z" />
  </svg>
);

const ShieldAlertIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M11,7H13V13H11V7M11,15H13V17H11V15Z" />
  </svg>
);

const HomeIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z" />
  </svg>
);

const AwayIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M21,16V14L13,9V3.5A1.5,1.5 0 0,0 11.5,2A1.5,1.5 0 0,0 10,3.5V9L2,14V16L10,13.5V19L8,20.5V22L11.5,21L15,22V20.5L13,19V13.5L21,16Z" />
  </svg>
);

const NightIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z" />
  </svg>
);

const VacationIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14.5,6C14.22,6 14,6.22 14,6.5C14,6.78 14.22,7 14.5,7C14.78,7 15,6.78 15,6.5C15,6.22 14.78,6 14.5,6M20,10C20.55,10 21,10.45 21,11V13C21,13.55 20.55,14 20,14H19.89C19.61,16.21 17.79,18 15.5,18H9.83L10.35,16.93C10.44,16.73 10.5,16.5 10.5,16.27C10.5,15.23 9.29,14.5 8,14.5C6.71,14.5 5.5,15.23 5.5,16.27C5.5,16.5 5.56,16.73 5.65,16.93L6.17,18H5.5A3.5,3.5 0 0,1 2,14.5V11A1,1 0 0,1 3,10H20M8,16.5A0.5,0.5 0 0,0 8.5,16A0.5,0.5 0 0,0 8,15.5A0.5,0.5 0 0,0 7.5,16A0.5,0.5 0 0,0 8,16.5M14.5,4A2.5,2.5 0 0,1 17,6.5C17,7.65 16.37,8.67 15.43,9.21L15.42,9.19C14.53,9.67 14.13,10.6 13.89,11.35L13.43,11L14,9.04C14,9.04 15,9 15,6.5A2.5,2.5 0 0,0 12.5,4A2.5,2.5 0 0,0 10,6.5C10,9 11,9.04 11,9.04L11.57,11L11.11,11.35C10.87,10.6 10.47,9.67 9.58,9.19L9.57,9.21C8.63,8.67 8,7.65 8,6.5A2.5,2.5 0 0,1 10.5,4A2.5,2.5 0 0,1 12.5,4A2.5,2.5 0 0,1 14.5,4Z" />
  </svg>
);

const CustomBypassIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7A2,2 0 0,1 14,9A2,2 0 0,1 12,11A2,2 0 0,1 10,9A2,2 0 0,1 12,7M12,17A7,7 0 0,1 5,10H7A5,5 0 0,0 12,15A5,5 0 0,0 17,10H19A7,7 0 0,1 12,17Z" />
  </svg>
);

const AlertIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z" />
  </svg>
);

// State display configuration
const getStateConfig = (state: string) => {
  switch (state) {
    case AlarmControlPanelState.DISARMED:
      return {
        icon: <ShieldOffIcon />,
        text: 'Disarmed',
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/30',
      };
    case AlarmControlPanelState.ARMED_HOME:
      return {
        icon: <ShieldIcon />,
        text: 'Armed Home',
        color: 'text-amber-500',
        bgColor: 'bg-amber-500/10',
        borderColor: 'border-amber-500/30',
      };
    case AlarmControlPanelState.ARMED_AWAY:
      return {
        icon: <ShieldIcon />,
        text: 'Armed Away',
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
      };
    case AlarmControlPanelState.ARMED_NIGHT:
      return {
        icon: <ShieldIcon />,
        text: 'Armed Night',
        color: 'text-indigo-500',
        bgColor: 'bg-indigo-500/10',
        borderColor: 'border-indigo-500/30',
      };
    case AlarmControlPanelState.ARMED_VACATION:
      return {
        icon: <ShieldIcon />,
        text: 'Armed Vacation',
        color: 'text-purple-500',
        bgColor: 'bg-purple-500/10',
        borderColor: 'border-purple-500/30',
      };
    case AlarmControlPanelState.ARMED_CUSTOM_BYPASS:
      return {
        icon: <ShieldIcon />,
        text: 'Armed Custom',
        color: 'text-orange-500',
        bgColor: 'bg-orange-500/10',
        borderColor: 'border-orange-500/30',
      };
    case AlarmControlPanelState.ARMING:
    case AlarmControlPanelState.PENDING:
      return {
        icon: <ShieldIcon />,
        text: state === 'arming' ? 'Arming...' : 'Pending...',
        color: 'text-amber-500',
        bgColor: 'bg-amber-500/10',
        borderColor: 'border-amber-500/30',
        animate: true,
      };
    case AlarmControlPanelState.TRIGGERED:
      return {
        icon: <ShieldAlertIcon />,
        text: 'TRIGGERED',
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        animate: true,
      };
    default:
      return {
        icon: <ShieldIcon />,
        text: state.replace(/_/g, ' ').charAt(0).toUpperCase() + state.slice(1).replace(/_/g, ' '),
        color: 'text-[var(--color-text-secondary)]',
        bgColor: 'bg-white/10',
        borderColor: 'border-white/20',
      };
  }
};

export interface WoowAlarmPanelEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowAlarmPanelEntityControls({
  entity,
  className,
}: WoowAlarmPanelEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const alarm = useAlarmPanelControl({ entity, callService });
  const [code, setCode] = useState('');

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Handle action with code
  const handleAction = useCallback(
    async (action: (code?: string) => Promise<void>) => {
      forwardHaptic();
      await action(code || undefined);
      setCode('');
    },
    [code, forwardHaptic]
  );

  // Check if code is required for arm actions
  const needsCodeForArm = alarm.codeArmRequired && alarm.requiresCode;

  const stateConfig = getStateConfig(alarm.state);
  const isTransitioning = alarm.isArming || alarm.isPending;
  const showDisarm = alarm.isArmed || alarm.isTriggered || isTransitioning;

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header */}
      <div className="flex flex-col gap-1">
        <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
          {alarm.friendlyName}
        </span>
        {alarm.changedBy && (
          <span className="text-xs text-[var(--color-text-tertiary)] font-body">
            Last changed by: {alarm.changedBy}
          </span>
        )}
      </div>

      {/* Section 2: Status Indicator */}
      <div className={cn(
        'flex flex-col items-center py-8 rounded-[20px] border-2 transition-all duration-300',
        stateConfig.bgColor,
        stateConfig.borderColor,
        'woow-animate-fade-in'
      )}>
        <div className={cn(
          'mb-4 transition-all duration-300',
          stateConfig.color,
          stateConfig.animate && 'animate-pulse'
        )}>
          {stateConfig.icon}
        </div>
        <p className={cn(
          'text-2xl font-semibold font-display',
          stateConfig.color
        )}>
          {stateConfig.text}
        </p>
      </div>

      {/* Section 3: Code Input */}
      {alarm.requiresCode && (
        <div className="space-y-2 woow-animate-fade-in">
          <label className="text-sm font-medium text-[var(--color-text-secondary)] font-body">
            {alarm.codeFormat === 'number' ? 'Enter PIN' : 'Enter Code'}
          </label>
          <input
            type={alarm.codeFormat === 'number' ? 'tel' : 'password'}
            inputMode={alarm.codeFormat === 'number' ? 'numeric' : 'text'}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={alarm.codeFormat === 'number' ? '••••' : '••••••'}
            className={cn(
              'w-full px-4 py-4 rounded-[20px]',
              'bg-white/70 backdrop-blur-sm',
              'border border-transparent',
              'text-[var(--color-text-primary)] text-center text-2xl tracking-[0.5em]',
              'font-display',
              'focus:outline-none focus:ring-[3px] focus:ring-[rgba(97,131,252,0.4)]',
              'transition-shadow duration-200',
              'placeholder:text-[var(--color-text-tertiary)] placeholder:tracking-[0.3em]'
            )}
          />
        </div>
      )}

      {/* Section 4: Disarm Button */}
      {showDisarm && (
        <button
          type="button"
          onClick={() => handleAction(alarm.disarm)}
          disabled={alarm.isUnavailable || (alarm.requiresCode && !code)}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-4 rounded-[20px]',
            'bg-emerald-500 text-white',
            'font-display font-semibold text-lg',
            'shadow-[0_4px_20px_rgba(16,185,129,0.4)]',
            'transition-all duration-300',
            'active:scale-[0.97]',
            'hover:bg-emerald-600',
            (alarm.isUnavailable || (alarm.requiresCode && !code)) && 'opacity-50 cursor-not-allowed'
          )}
        >
          <ShieldOffIcon />
          Disarm
        </button>
      )}

      {/* Section 5: Arm Mode Buttons */}
      {alarm.isDisarmed && (
        <div className="grid grid-cols-2 gap-3 woow-animate-fade-in">
          {alarm.supportsArmHome && (
            <button
              type="button"
              onClick={() => handleAction(alarm.armHome)}
              disabled={alarm.isUnavailable || (needsCodeForArm && !code)}
              className={cn(
                'flex items-center justify-center gap-2 py-4 rounded-[20px]',
                'bg-amber-500 text-white',
                'font-display font-semibold',
                'shadow-[0_4px_14px_rgba(245,158,11,0.3)]',
                'transition-all duration-200',
                'active:scale-[0.97]',
                'hover:bg-amber-600',
                (alarm.isUnavailable || (needsCodeForArm && !code)) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <HomeIcon />
              Home
            </button>
          )}

          {alarm.supportsArmAway && (
            <button
              type="button"
              onClick={() => handleAction(alarm.armAway)}
              disabled={alarm.isUnavailable || (needsCodeForArm && !code)}
              className={cn(
                'flex items-center justify-center gap-2 py-4 rounded-[20px]',
                'bg-red-500 text-white',
                'font-display font-semibold',
                'shadow-[0_4px_14px_rgba(239,68,68,0.3)]',
                'transition-all duration-200',
                'active:scale-[0.97]',
                'hover:bg-red-600',
                (alarm.isUnavailable || (needsCodeForArm && !code)) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <AwayIcon />
              Away
            </button>
          )}

          {alarm.supportsArmNight && (
            <button
              type="button"
              onClick={() => handleAction(alarm.armNight)}
              disabled={alarm.isUnavailable || (needsCodeForArm && !code)}
              className={cn(
                'flex items-center justify-center gap-2 py-4 rounded-[20px]',
                'bg-indigo-500 text-white',
                'font-display font-semibold',
                'shadow-[0_4px_14px_rgba(99,102,241,0.3)]',
                'transition-all duration-200',
                'active:scale-[0.97]',
                'hover:bg-indigo-600',
                (alarm.isUnavailable || (needsCodeForArm && !code)) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <NightIcon />
              Night
            </button>
          )}

          {alarm.supportsArmVacation && (
            <button
              type="button"
              onClick={() => handleAction(alarm.armVacation)}
              disabled={alarm.isUnavailable || (needsCodeForArm && !code)}
              className={cn(
                'flex items-center justify-center gap-2 py-4 rounded-[20px]',
                'bg-purple-500 text-white',
                'font-display font-semibold',
                'shadow-[0_4px_14px_rgba(168,85,247,0.3)]',
                'transition-all duration-200',
                'active:scale-[0.97]',
                'hover:bg-purple-600',
                (alarm.isUnavailable || (needsCodeForArm && !code)) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <VacationIcon />
              Vacation
            </button>
          )}

          {alarm.supportsArmCustomBypass && (
            <button
              type="button"
              onClick={() => handleAction(alarm.armCustomBypass)}
              disabled={alarm.isUnavailable || (needsCodeForArm && !code)}
              className={cn(
                'col-span-2 flex items-center justify-center gap-2 py-4 rounded-[20px]',
                'bg-orange-500 text-white',
                'font-display font-semibold',
                'shadow-[0_4px_14px_rgba(249,115,22,0.3)]',
                'transition-all duration-200',
                'active:scale-[0.97]',
                'hover:bg-orange-600',
                (alarm.isUnavailable || (needsCodeForArm && !code)) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <CustomBypassIcon />
              Custom Bypass
            </button>
          )}
        </div>
      )}

      {/* Section 6: Trigger Button (Testing) */}
      {alarm.supportsTrigger && alarm.isDisarmed && (
        <div className="pt-4 border-t border-white/20 woow-animate-fade-in">
          <button
            type="button"
            onClick={() => handleAction(alarm.trigger)}
            disabled={alarm.isUnavailable}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-3 rounded-[20px]',
              'bg-transparent',
              'text-red-500',
              'border border-red-500/30',
              'font-display font-semibold text-sm',
              'transition-all duration-200',
              'hover:bg-red-500/10 active:scale-[0.98]',
              alarm.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            <AlertIcon />
            Trigger Alarm (Test)
          </button>
        </div>
      )}
    </div>
  );
}

export default WoowAlarmPanelEntityControls;

'use client';

import React from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useSwitchControl } from '../hooks/useSwitchControl';
import { WoowSwitchToggle } from './WoowSwitchToggle';

/**
 * WoowSwitchEntityControls - HA Core compatible switch controls
 *
 * This component matches the structure of HA Core's more-info-switch:
 * 1. State header (name + on/off status)
 * 2. Toggle control
 *
 * Supports switch, input_boolean, and fan domains.
 */

export interface WoowSwitchEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowSwitchEntityControls({
  entity,
  className,
}: WoowSwitchEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const switchControl = useSwitchControl({ entity, callService });

  return (
    <div className={cn('woow-entity-controls woow-entity-switch flex flex-col gap-6', className)}>
      {/* Section 1: State Header with enhanced indicator */}
      <div className="flex items-center justify-between woow-animate-slide-up">
        <div className="flex flex-col gap-1.5">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {switchControl.friendlyName}
          </span>
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium font-body w-fit',
            'transition-all duration-300',
            switchControl.isUnavailable
              ? 'bg-gray-100 text-gray-500'
              : switchControl.isOn
                ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700'
                : 'bg-white/60 text-[var(--color-text-secondary)]'
          )}>
            <span className={cn(
              'w-2 h-2 rounded-full transition-all duration-300',
              switchControl.isUnavailable
                ? 'bg-gray-400'
                : switchControl.isOn
                  ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]'
                  : 'bg-gray-300'
            )} />
            {switchControl.isUnavailable
              ? 'Unavailable'
              : switchControl.isOn
                ? 'On'
                : 'Off'}
          </div>
        </div>
      </div>

      {/* Section 2: Toggle Control with enhanced styling */}
      <div className="flex justify-center py-6 woow-animate-scale-in woow-delay-1">
        <WoowSwitchToggle
          isOn={switchControl.isOn}
          disabled={switchControl.isUnavailable}
          onToggle={switchControl.toggle}
        />
      </div>

      {/* Section 3: Quick Actions - Enhanced button styling */}
      <div className="flex gap-3 woow-animate-slide-up woow-delay-2">
        <button
          type="button"
          disabled={switchControl.isUnavailable || switchControl.isOn}
          onClick={switchControl.turnOn}
          aria-label={`Turn on ${switchControl.friendlyName}`}
          className={cn(
            'woow-mode-btn flex-1 justify-center',
            // Enabled state - primary action with green gradient
            !switchControl.isOn && !switchControl.isUnavailable && 'active woow-gradient-green',
            // Disabled state
            (switchControl.isOn || switchControl.isUnavailable) && 'opacity-50 cursor-not-allowed'
          )}
        >
          Turn On
        </button>
        <button
          type="button"
          disabled={switchControl.isUnavailable || !switchControl.isOn}
          onClick={switchControl.turnOff}
          aria-label={`Turn off ${switchControl.friendlyName}`}
          className={cn(
            'woow-mode-btn flex-1 justify-center',
            // Disabled state
            (!switchControl.isOn || switchControl.isUnavailable) && 'opacity-50 cursor-not-allowed'
          )}
        >
          Turn Off
        </button>
      </div>
    </div>
  );
}

export default WoowSwitchEntityControls;

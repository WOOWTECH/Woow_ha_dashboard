'use client';

import React from 'react';
import type { HassEntity } from '@/types/ha';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { useInputBooleanControl } from '../hooks/useInputBooleanControl';

export interface WoowInputBooleanEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowInputBooleanEntityControls - HA Core logic + Woowtech visual styling
 *
 * Control component for input boolean entities.
 * Simple on/off toggle for user-defined boolean states.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (var(--color-woow-blue)) accent
 * - Toggle switch with smooth animation
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowInputBooleanEntityControls({
  entity,
}: WoowInputBooleanEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const {
    friendlyName,
    isOn,
    isUnavailable,
    toggle,
  } = useInputBooleanControl({ entity, callService });

  const handleToggle = () => {
    if (isUnavailable) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    toggle();
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Main control card */}
      <div
        className="p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          {/* Boolean icon */}
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
            isOn ? 'bg-[var(--color-woow-blue)]/10 text-[var(--color-woow-blue)]' : 'bg-black/5 dark:bg-white/10 text-[var(--color-text-tertiary)]'
          }`}>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-medium text-lg text-[var(--color-text-primary)] truncate font-['Outfit',sans-serif]">
              {friendlyName}
            </div>
            <div className={`text-sm ${isOn ? 'text-[var(--color-woow-blue)]' : 'text-[var(--color-text-secondary)]'}`}>
              {isUnavailable ? 'Unavailable' : isOn ? 'On' : 'Off'}
            </div>
          </div>

          {/* Toggle switch */}
          <button
            onClick={handleToggle}
            disabled={isUnavailable}
            className={`relative w-14 h-8 rounded-full transition-all duration-200 ${
              isOn
                ? 'bg-[var(--color-woow-blue)]'
                : 'bg-black/10 dark:bg-white/20'
            } ${isUnavailable ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            aria-label={isOn ? 'Turn off' : 'Turn on'}
          >
            <span
              className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-200 ${
                isOn ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Quick action buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => {
            if (isUnavailable || !isOn) return;
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate(10);
            }
            toggle();
          }}
          disabled={isUnavailable || !isOn}
          className={`flex-1 p-4 rounded-[20px] font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
            isOn
              ? 'bg-black/5 dark:bg-white/10 text-[var(--color-text-primary)] hover:bg-black/10 dark:hover:bg-white/15 active:scale-[0.98]'
              : 'bg-black/5 dark:bg-white/5 text-[var(--color-text-tertiary)] cursor-not-allowed'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
          <span>Turn Off</span>
        </button>

        <button
          onClick={() => {
            if (isUnavailable || isOn) return;
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate(10);
            }
            toggle();
          }}
          disabled={isUnavailable || isOn}
          className={`flex-1 p-4 rounded-[20px] font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
            !isOn
              ? 'bg-[var(--color-woow-blue)] text-white hover:bg-[#4f6fd9] active:scale-[0.98]'
              : 'bg-[var(--color-woow-blue)]/30 text-white/50 cursor-not-allowed'
          }`}
          style={!isOn && !isUnavailable ? { boxShadow: '0 4px 24px rgba(97, 131, 252, 0.3)' } : undefined}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>Turn On</span>
        </button>
      </div>
    </div>
  );
}

export default WoowInputBooleanEntityControls;

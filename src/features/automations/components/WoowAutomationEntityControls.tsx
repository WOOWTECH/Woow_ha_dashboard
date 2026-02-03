'use client';

import React, { useState } from 'react';
import type { HassEntity } from '@/types/ha';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { useAutomationControl } from '../hooks/useAutomationControl';

export interface WoowAutomationEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowAutomationEntityControls - HA Core logic + Woowtech visual styling
 *
 * Control component for automation entities.
 * Allows enabling/disabling and manual triggering.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (var(--color-woow-blue)) accent
 * - Toggle switch for enable/disable
 * - Trigger button
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowAutomationEntityControls({
  entity,
}: WoowAutomationEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const {
    friendlyName,
    isOn,
    isUnavailable,
    lastTriggeredRelative,
    currentRuns,
    mode,
    toggle,
    trigger,
  } = useAutomationControl({ entity, callService });

  const [isTriggering, setIsTriggering] = useState(false);

  const handleToggle = () => {
    if (isUnavailable) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    toggle();
  };

  const handleTrigger = async () => {
    if (isUnavailable || isTriggering) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([10, 50, 10]);
    }
    setIsTriggering(true);
    try {
      await trigger();
    } finally {
      setTimeout(() => setIsTriggering(false), 1000);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Main control card */}
      <div
        className="p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          {/* Automation icon */}
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isOn ? 'bg-[var(--color-woow-blue)]/10 text-[var(--color-woow-blue)]' : 'bg-black/5 dark:bg-white/10 text-[var(--color-text-tertiary)]'
          }`}>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-medium text-lg text-[var(--color-text-primary)] truncate font-['Outfit',sans-serif]">
              {friendlyName}
            </div>
            <div className="text-sm text-[var(--color-text-secondary)]">
              {isUnavailable ? 'Unavailable' : isOn ? 'Enabled' : 'Disabled'}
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
            aria-label={isOn ? 'Disable automation' : 'Enable automation'}
          >
            <span
              className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-200 ${
                isOn ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>

        {/* Last triggered info */}
        <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/10">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--color-text-tertiary)]">Last triggered</span>
            <span className="text-[var(--color-text-secondary)] font-medium">{lastTriggeredRelative}</span>
          </div>
        </div>
      </div>

      {/* Trigger button */}
      <button
        onClick={handleTrigger}
        disabled={isUnavailable || isTriggering}
        className={`w-full p-4 rounded-[20px] font-medium text-white transition-all duration-200 flex items-center justify-center gap-2 ${
          isTriggering
            ? 'bg-emerald-500'
            : 'bg-[var(--color-woow-blue)] hover:bg-[#4f6fd9] active:scale-[0.98]'
        } ${isUnavailable ? 'opacity-50 cursor-not-allowed' : ''}`}
        style={{ boxShadow: '0 4px 24px rgba(97, 131, 252, 0.3)' }}
      >
        {isTriggering ? (
          <>
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Triggered</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Trigger Now</span>
          </>
        )}
      </button>

      {/* Mode info */}
      {mode && (
        <div
          className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--color-text-tertiary)]">Mode</span>
            <span className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 text-[var(--color-text-secondary)] font-medium capitalize">
              {mode}
            </span>
          </div>
          {currentRuns !== undefined && currentRuns > 0 && (
            <div className="flex items-center justify-between text-sm mt-2 pt-2 border-t border-black/5 dark:border-white/10">
              <span className="text-[var(--color-text-tertiary)]">Currently running</span>
              <span className="text-[var(--color-woow-blue)] font-medium">{currentRuns}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WoowAutomationEntityControls;

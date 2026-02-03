'use client';

import React, { useState } from 'react';
import type { HassEntity } from '@/types/ha';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { useScriptControl } from '../hooks/useScriptControl';

export interface WoowScriptEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowScriptEntityControls - HA Core logic + Woowtech visual styling
 *
 * Control component for script entities.
 * Allows running and stopping scripts.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (var(--color-woow-blue)) accent
 * - Run/Stop buttons
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowScriptEntityControls({
  entity,
}: WoowScriptEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const {
    friendlyName,
    isRunning,
    isUnavailable,
    lastTriggeredRelative,
    currentRuns,
    mode,
    turnOn,
    turnOff,
  } = useScriptControl({ entity, callService });

  const [isExecuting, setIsExecuting] = useState(false);

  const handleRun = async () => {
    if (isUnavailable || isExecuting) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([10, 50, 10]);
    }
    setIsExecuting(true);
    try {
      await turnOn();
    } finally {
      setTimeout(() => setIsExecuting(false), 1000);
    }
  };

  const handleStop = async () => {
    if (isUnavailable || !isRunning) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    await turnOff();
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Main info card */}
      <div
        className="p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          {/* Script icon */}
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isRunning ? 'bg-emerald-500/10 text-emerald-500' : 'bg-black/5 dark:bg-white/10 text-[var(--color-text-tertiary)]'
          }`}>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-medium text-lg text-[var(--color-text-primary)] truncate font-['Outfit',sans-serif]">
              {friendlyName}
            </div>
            <div className={`text-sm ${isRunning ? 'text-emerald-500' : 'text-[var(--color-text-secondary)]'}`}>
              {isUnavailable ? 'Unavailable' : isRunning ? 'Running' : 'Idle'}
            </div>
          </div>

          {/* Running indicator */}
          {isRunning && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-medium text-emerald-500">Running</span>
            </div>
          )}
        </div>

        {/* Last triggered info */}
        <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/10">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--color-text-tertiary)]">Last run</span>
            <span className="text-[var(--color-text-secondary)] font-medium">{lastTriggeredRelative}</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        {/* Run button */}
        <button
          onClick={handleRun}
          disabled={isUnavailable || isExecuting}
          className={`flex-1 p-4 rounded-[20px] font-medium text-white transition-all duration-200 flex items-center justify-center gap-2 ${
            isExecuting
              ? 'bg-emerald-500'
              : 'bg-[var(--color-woow-blue)] hover:bg-[#4f6fd9] active:scale-[0.98]'
          } ${isUnavailable ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={{ boxShadow: '0 4px 24px rgba(97, 131, 252, 0.3)' }}
        >
          {isExecuting ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Starting...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Run Script</span>
            </>
          )}
        </button>

        {/* Stop button (only shown when running) */}
        {isRunning && (
          <button
            onClick={handleStop}
            disabled={isUnavailable}
            className="p-4 rounded-[20px] font-medium text-red-500 bg-red-500/10 hover:bg-red-500/20 transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
            </svg>
            <span>Stop</span>
          </button>
        )}
      </div>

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
              <span className="text-[var(--color-text-tertiary)]">Running instances</span>
              <span className="text-emerald-500 font-medium">{currentRuns}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WoowScriptEntityControls;

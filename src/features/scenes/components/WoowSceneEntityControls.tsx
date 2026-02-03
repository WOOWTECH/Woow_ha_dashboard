'use client';

import React, { useState } from 'react';
import type { HassEntity } from '@/types/ha';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { useSceneControl } from '../hooks/useSceneControl';

export interface WoowSceneEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowSceneEntityControls - HA Core logic + Woowtech visual styling
 *
 * Control component for scene entities.
 * Allows activating scenes with optional transition.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (#6183FC) accent
 * - Activate button with visual feedback
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowSceneEntityControls({
  entity,
}: WoowSceneEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const {
    friendlyName,
    isUnavailable,
    entityCount,
    activate,
  } = useSceneControl({ entity, callService });

  const [isActivating, setIsActivating] = useState(false);

  const handleActivate = async () => {
    if (isUnavailable || isActivating) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([10, 50, 10]);
    }
    setIsActivating(true);
    try {
      await activate();
    } finally {
      setTimeout(() => setIsActivating(false), 1500);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Main info card */}
      <div
        className="p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          {/* Scene icon */}
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
            isActivating
              ? 'bg-[var(--color-woow-blue)] text-white scale-110'
              : 'bg-[var(--color-woow-blue)]/10 text-[var(--color-woow-blue)]'
          }`}>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-medium text-lg text-[var(--color-text-primary)] truncate font-['Outfit',sans-serif]">
              {friendlyName}
            </div>
            <div className="text-sm text-[var(--color-text-secondary)]">
              {isUnavailable ? 'Unavailable' : `${entityCount} ${entityCount === 1 ? 'entity' : 'entities'}`}
            </div>
          </div>

          {/* Activating indicator */}
          {isActivating && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-woow-blue)]/10">
              <div className="w-2 h-2 rounded-full bg-[var(--color-woow-blue)] animate-pulse" />
              <span className="text-sm font-medium text-[var(--color-woow-blue)]">Activating</span>
            </div>
          )}
        </div>
      </div>

      {/* Activate button */}
      <button
        onClick={handleActivate}
        disabled={isUnavailable || isActivating}
        className={`w-full p-4 rounded-[20px] font-medium text-white transition-all duration-200 flex items-center justify-center gap-2 ${
          isActivating
            ? 'bg-emerald-500'
            : 'bg-[var(--color-woow-blue)] hover:bg-[var(--color-woow-blue-hover)] active:scale-[0.98]'
        } ${isUnavailable ? 'opacity-50 cursor-not-allowed' : ''}`}
        style={{ boxShadow: isActivating ? '0 4px 24px rgba(16, 185, 129, 0.3)' : '0 4px 24px rgba(97, 131, 252, 0.3)' }}
      >
        {isActivating ? (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>Activated!</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Activate Scene</span>
          </>
        )}
      </button>

      {/* Description */}
      <div
        className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl text-center"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="text-sm text-[var(--color-text-tertiary)]">
          Activating this scene will set {entityCount} {entityCount === 1 ? 'entity' : 'entities'} to their saved states
        </div>
      </div>
    </div>
  );
}

export default WoowSceneEntityControls;

'use client';

import React from 'react';
import type { HassEntity } from '@/types/ha';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { useInputSelectControl } from '../hooks/useInputSelectControl';

export interface WoowInputSelectEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowInputSelectEntityControls - HA Core logic + Woowtech visual styling
 *
 * Control component for input select entities.
 * Allows selecting from a list of predefined options.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (var(--color-woow-blue)) accent
 * - Option buttons in a grid layout
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowInputSelectEntityControls({
  entity,
}: WoowInputSelectEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const {
    friendlyName,
    currentOption,
    isUnavailable,
    options,
    selectOption,
  } = useInputSelectControl({ entity, callService });

  const handleSelectOption = (option: string) => {
    if (isUnavailable || option === currentOption) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    selectOption(option);
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Current value display */}
      <div
        className="p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          {/* Select icon */}
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[var(--color-woow-blue)]/10 text-[var(--color-woow-blue)]">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-[var(--color-text-secondary)] font-['Outfit',sans-serif]">
              {friendlyName}
            </div>
            <div className="font-semibold text-xl text-[var(--color-text-primary)] truncate font-['DM_Sans',sans-serif]">
              {isUnavailable ? 'Unavailable' : currentOption || 'No selection'}
            </div>
          </div>
        </div>
      </div>

      {/* Options grid */}
      {options.length > 0 && (
        <div
          className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="text-sm font-medium text-[var(--color-text-secondary)] mb-3 font-['Outfit',sans-serif]">
            Select Option
          </div>
          <div className="grid grid-cols-2 gap-2">
            {options.map((option) => {
              const isSelected = option === currentOption;
              return (
                <button
                  key={option}
                  onClick={() => handleSelectOption(option)}
                  disabled={isUnavailable}
                  className={`p-3 rounded-xl font-medium text-sm transition-all duration-200 truncate ${
                    isSelected
                      ? 'bg-[var(--color-woow-blue)] text-white'
                      : 'bg-black/5 dark:bg-white/10 text-[var(--color-text-primary)] hover:bg-black/10 dark:hover:bg-white/15'
                  } ${isUnavailable ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                  style={isSelected ? { boxShadow: '0 2px 12px rgba(97, 131, 252, 0.3)' } : undefined}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {options.length === 0 && !isUnavailable && (
        <div
          className="p-4 rounded-[20px] bg-black/5 dark:bg-white/5 text-center"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="text-[var(--color-text-tertiary)] text-sm">
            No options available
          </div>
        </div>
      )}
    </div>
  );
}

export default WoowInputSelectEntityControls;

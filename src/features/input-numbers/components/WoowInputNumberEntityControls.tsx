'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { HassEntity } from '@/types/ha';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { useInputNumberControl } from '../hooks/useInputNumberControl';

export interface WoowInputNumberEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowInputNumberEntityControls - HA Core logic + Woowtech visual styling
 *
 * Control component for input number entities.
 * Allows setting numeric values with slider or +/- buttons.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (#6183FC) accent
 * - Smooth slider with pointer capture
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowInputNumberEntityControls({
  entity,
}: WoowInputNumberEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const {
    friendlyName,
    value,
    isUnavailable,
    min,
    max,
    step,
    unitOfMeasurement,
    percentage,
    setValue,
    increment,
    decrement,
  } = useInputNumberControl({ entity, callService });

  const [localValue, setLocalValue] = useState(value);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const commitTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync local value with entity state when not dragging
  useEffect(() => {
    if (!isDragging) {
      setLocalValue(value);
    }
  }, [value, isDragging]);

  // Calculate value from position
  const calculateValueFromPosition = useCallback((clientX: number) => {
    if (!sliderRef.current) return value;
    const rect = sliderRef.current.getBoundingClientRect();
    const position = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rawValue = min + position * (max - min);
    // Round to step
    const steppedValue = Math.round(rawValue / step) * step;
    return Math.min(Math.max(steppedValue, min), max);
  }, [min, max, step, value]);

  // Commit value to HA
  const commitValue = useCallback((newValue: number) => {
    if (commitTimeoutRef.current) {
      clearTimeout(commitTimeoutRef.current);
    }
    commitTimeoutRef.current = setTimeout(() => {
      setValue(newValue);
    }, 100);
  }, [setValue]);

  // Handle pointer events
  const handlePointerDown = (e: React.PointerEvent) => {
    if (isUnavailable) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    const newValue = calculateValueFromPosition(e.clientX);
    setLocalValue(newValue);
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(5);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || isUnavailable) return;
    const newValue = calculateValueFromPosition(e.clientX);
    setLocalValue(newValue);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    commitValue(localValue);
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
  };

  const handleIncrement = () => {
    if (isUnavailable) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(5);
    }
    increment();
  };

  const handleDecrement = () => {
    if (isUnavailable) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(5);
    }
    decrement();
  };

  // Local percentage for smooth display
  const localPercentage = max !== min ? ((localValue - min) / (max - min)) * 100 : 0;

  // Format display value
  const formatValue = (v: number) => {
    const decimals = step < 1 ? Math.max(0, -Math.floor(Math.log10(step))) : 0;
    return v.toFixed(decimals);
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Current value display */}
      <div
        className="p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          {/* Number icon */}
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[var(--color-woow-blue)]/10 text-[var(--color-woow-blue)]">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-[var(--color-text-secondary)] font-['Outfit',sans-serif]">
              {friendlyName}
            </div>
            <div className="font-semibold text-2xl text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {isUnavailable ? 'Unavailable' : (
                <>
                  {formatValue(isDragging ? localValue : value)}
                  {unitOfMeasurement && (
                    <span className="text-lg font-normal text-[var(--color-text-secondary)] ml-1">
                      {unitOfMeasurement}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Slider */}
      <div
        className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div
          ref={sliderRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative h-12 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden ${
            isUnavailable ? 'opacity-50' : 'cursor-pointer'
          }`}
          style={{ touchAction: 'none' }}
        >
          {/* Fill */}
          <div
            className="absolute inset-y-0 left-0 bg-[var(--color-woow-blue)] transition-all"
            style={{
              width: `${isDragging ? localPercentage : percentage}%`,
              transitionDuration: isDragging ? '0ms' : '150ms',
            }}
          />
          {/* Thumb */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white shadow-lg transition-all"
            style={{
              left: `calc(${isDragging ? localPercentage : percentage}% - 12px)`,
              transitionDuration: isDragging ? '0ms' : '150ms',
            }}
          />
        </div>

        {/* Min/Max labels */}
        <div className="flex justify-between mt-2 text-xs text-[var(--color-text-tertiary)]">
          <span>{formatValue(min)}{unitOfMeasurement && ` ${unitOfMeasurement}`}</span>
          <span>{formatValue(max)}{unitOfMeasurement && ` ${unitOfMeasurement}`}</span>
        </div>
      </div>

      {/* +/- Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleDecrement}
          disabled={isUnavailable || value <= min}
          className={`flex-1 p-4 rounded-[20px] font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
            isUnavailable || value <= min
              ? 'bg-black/5 dark:bg-white/5 text-[var(--color-text-tertiary)] cursor-not-allowed'
              : 'bg-black/5 dark:bg-white/10 text-[var(--color-text-primary)] hover:bg-black/10 dark:hover:bg-white/15 active:scale-[0.98]'
          }`}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
          </svg>
          <span>-{formatValue(step)}</span>
        </button>

        <button
          onClick={handleIncrement}
          disabled={isUnavailable || value >= max}
          className={`flex-1 p-4 rounded-[20px] font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
            isUnavailable || value >= max
              ? 'bg-[var(--color-woow-blue)]/30 text-white/50 cursor-not-allowed'
              : 'bg-[var(--color-woow-blue)] text-white hover:bg-[var(--color-woow-blue-hover)] active:scale-[0.98]'
          }`}
          style={!isUnavailable && value < max ? { boxShadow: '0 4px 24px rgba(97, 131, 252, 0.3)' } : undefined}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>+{formatValue(step)}</span>
        </button>
      </div>
    </div>
  );
}

export default WoowInputNumberEntityControls;

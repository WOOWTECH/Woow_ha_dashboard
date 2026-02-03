'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useFanControl } from '../hooks/useFanControl';
import { WoowControlSlider } from '@/features/lights/components/WoowControlSlider';

/**
 * WoowFanEntityControls - HA Core compatible fan controls
 *
 * This component matches the structure of HA Core's more-info-fan:
 * 1. State header (name + speed %)
 * 2. Power toggle
 * 3. Speed slider (if supported)
 * 4. Direction selector (if supported)
 * 5. Oscillation toggle (if supported)
 * 6. Preset modes (if supported)
 */

// SVG Icons for fan controls
const PowerIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

const FanIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z" />
  </svg>
);

const ForwardIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z" />
  </svg>
);

const ReverseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z" />
  </svg>
);

const OscillateIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,5A2,2 0 0,1 14,7C14,7.24 13.96,7.47 13.88,7.69C17.95,8.5 21,11.91 21,16H3C3,11.91 6.05,8.5 10.12,7.69C10.04,7.47 10,7.24 10,7A2,2 0 0,1 12,5M22,19H2V17H22V19Z" />
  </svg>
);

export interface WoowFanEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowFanEntityControls({
  entity,
  className,
}: WoowFanEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const fan = useFanControl({ entity, callService });
  const [speedValue, setSpeedValue] = useState<number | undefined>(undefined);

  // Display speed (use internal state while dragging)
  const displaySpeed = speedValue ?? fan.percentage;

  // Speed slider handlers
  const handleSpeedSliderMoved = useCallback((value: number | undefined) => {
    if (value === undefined) {
      setSpeedValue(undefined);
    } else {
      setSpeedValue(Math.round(value));
    }
  }, []);

  const handleSpeedSliderChanged = useCallback((value: number) => {
    fan.setPercentage(Math.round(value));
    setSpeedValue(undefined);
  }, [fan]);

  // State display
  const stateDisplay = fan.isOn
    ? displaySpeed !== undefined
      ? `${displaySpeed}%`
      : 'On'
    : 'Off';

  // Determine fan spin speed class
  const getSpinClass = () => {
    if (!fan.isOn || displaySpeed === undefined) return '';
    if (displaySpeed < 34) return 'slow';
    if (displaySpeed < 67) return 'medium';
    return 'fast';
  };

  return (
    <div className={cn('woow-entity-controls woow-entity-fan flex flex-col gap-6', className)}>
      {/* Section 1: State Header + Power Toggle */}
      <div className="flex items-center justify-between woow-animate-slide-up">
        <div className="flex flex-col gap-1.5">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {fan.friendlyName}
          </span>
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium font-body w-fit',
            'transition-all duration-300',
            fan.isOn
              ? 'bg-gradient-to-r from-cyan-100 to-teal-100 text-cyan-700'
              : 'bg-white/60 text-[var(--color-text-secondary)]'
          )}>
            <span className={cn(
              'woow-fan-icon',
              fan.isOn && `spinning ${getSpinClass()}`
            )}>
              <FanIcon />
            </span>
            {stateDisplay}
          </div>
        </div>

        {/* Power toggle button - Enhanced fan styling */}
        <button
          type="button"
          onClick={() => fan.toggle()}
          disabled={fan.isUnavailable}
          aria-label={`Toggle ${fan.friendlyName} ${fan.isOn ? 'off' : 'on'}`}
          aria-pressed={fan.isOn}
          className={cn(
            'woow-power-btn',
            fan.isOn ? 'on' : 'off',
            fan.isUnavailable && 'opacity-50 cursor-not-allowed grayscale'
          )}
        >
          <PowerIcon />
        </button>
      </div>

      {/* Section 2: Speed Slider - Enhanced with fan theme */}
      {fan.supportsSpeed && (
        <div className="space-y-3 woow-animate-scale-in woow-delay-1">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 woow-label">
              <span className="text-cyan-500"><FanIcon /></span>
              <span>Speed</span>
            </div>
            <span className="woow-value-badge" style={{
              background: fan.isOn ? 'rgba(6, 182, 212, 0.1)' : undefined,
              color: fan.isOn ? '#0E7490' : undefined
            }}>
              {displaySpeed ?? 0}%
            </span>
          </div>
          <WoowControlSlider
            value={displaySpeed}
            min={0}
            max={100}
            step={fan.percentageStep}
            disabled={fan.isUnavailable || !fan.isOn}
            mode="start"
            tooltipMode="interaction"
            formatTooltip={(val) => `${Math.round(val)}%`}
            label="Fan Speed"
            onSliderMoved={handleSpeedSliderMoved}
            onValueChanged={handleSpeedSliderChanged}
            sliderColor="#06B6D4"
            className="w-full"
          />
        </div>
      )}

      {/* Section 3: Direction Selector - Enhanced styling */}
      {fan.supportsDirection && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-2">
          <p className="woow-label px-1">Direction</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => fan.setDirection('forward')}
              disabled={fan.isUnavailable || !fan.isOn}
              aria-label="Set fan direction to forward"
              aria-pressed={fan.direction === 'forward'}
              className={cn(
                'woow-mode-btn flex-1 justify-center',
                fan.direction === 'forward' && 'active woow-gradient-cyan',
                (fan.isUnavailable || !fan.isOn) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <ForwardIcon />
              Forward
            </button>
            <button
              type="button"
              onClick={() => fan.setDirection('reverse')}
              disabled={fan.isUnavailable || !fan.isOn}
              aria-label="Set fan direction to reverse"
              aria-pressed={fan.direction === 'reverse'}
              className={cn(
                'woow-mode-btn flex-1 justify-center',
                fan.direction === 'reverse' && 'active woow-gradient-cyan',
                (fan.isUnavailable || !fan.isOn) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <ReverseIcon />
              Reverse
            </button>
          </div>
        </div>
      )}

      {/* Section 4: Oscillation Toggle - Enhanced styling */}
      {fan.supportsOscillate && (
        <div className="flex items-center justify-between woow-animate-slide-up woow-delay-3 px-1">
          <div className="flex items-center gap-2 woow-label">
            <span className="text-cyan-500"><OscillateIcon /></span>
            <span>Oscillation</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={fan.oscillating}
            onClick={() => fan.setOscillating(!fan.oscillating)}
            disabled={fan.isUnavailable || !fan.isOn}
            className={cn(
              'woow-toggle-switch',
              fan.oscillating && 'on',
              (fan.isUnavailable || !fan.isOn) && 'opacity-50 cursor-not-allowed'
            )}
            style={fan.oscillating ? {
              background: 'linear-gradient(135deg, #22D3EE 0%, #06B6D4 100%)',
            } : undefined}
          />
        </div>
      )}

      {/* Section 5: Preset Modes - Enhanced styling */}
      {fan.supportsPresetMode && fan.presetModes.length > 0 && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-4">
          <p className="woow-label px-1">Preset Mode</p>
          <select
            value={fan.presetMode ?? ''}
            onChange={(e) => fan.setPresetMode(e.target.value)}
            disabled={fan.isUnavailable || !fan.isOn}
            className={cn(
              'woow-select',
              (fan.isUnavailable || !fan.isOn) && 'opacity-50 cursor-not-allowed'
            )}
          >
            {fan.presetModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode.charAt(0).toUpperCase() + mode.slice(1).replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

export default WoowFanEntityControls;

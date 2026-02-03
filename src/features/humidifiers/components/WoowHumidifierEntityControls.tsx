'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useHumidifierControl } from '../hooks/useHumidifierControl';
import { WoowControlSlider } from '@/features/lights/components/WoowControlSlider';

/**
 * WoowHumidifierEntityControls - HA Core compatible humidifier controls
 *
 * This component matches the structure of HA Core's more-info-humidifier:
 * 1. State header with current humidity
 * 2. Power toggle
 * 3. Target humidity slider
 * 4. Mode selector
 */

// SVG Icons for humidifier controls
const HumidifierIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z" />
  </svg>
);

const DehumidifierIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M12,18A4,4 0 0,1 8,14C8,13 8.25,12.25 8.6,11.6L16.4,11.6C16.75,12.25 17,13 17,14A4,4 0 0,1 12,18Z" />
  </svg>
);

const DropletIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25Z" />
  </svg>
);

const PowerIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

export interface WoowHumidifierEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowHumidifierEntityControls({
  entity,
  className,
}: WoowHumidifierEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const humidifier = useHumidifierControl({ entity, callService });
  const [humidityValue, setHumidityValue] = useState<number | undefined>(undefined);

  // Display humidity (use internal state while dragging)
  const displayHumidity = humidityValue ?? humidifier.targetHumidity ?? humidifier.minHumidity;

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Humidity slider handlers
  const handleHumiditySliderMoved = useCallback((value: number | undefined) => {
    if (value === undefined) {
      setHumidityValue(undefined);
    } else {
      setHumidityValue(Math.round(value));
    }
  }, []);

  const handleHumiditySliderChanged = useCallback((value: number) => {
    humidifier.setHumidity(Math.round(value));
    setHumidityValue(undefined);
  }, [humidifier]);

  // Determine if it's a dehumidifier based on device_class
  const isDehumidifier = humidifier.deviceClass === 'dehumidifier';

  // Get action display
  const getActionDisplay = () => {
    if (!humidifier.isOn) return 'Off';
    if (humidifier.action) {
      return humidifier.action.charAt(0).toUpperCase() + humidifier.action.slice(1).replace(/_/g, ' ');
    }
    return 'On';
  };

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header + Power Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {humidifier.friendlyName}
          </span>
          <div className="flex items-center gap-2">
            <span className={cn(
              isDehumidifier ? 'text-amber-500' : 'text-sky-500'
            )}>
              {isDehumidifier ? <DehumidifierIcon /> : <HumidifierIcon />}
            </span>
            <span className={cn(
              'text-sm font-medium font-body',
              humidifier.isOn ? 'text-[var(--color-woow-blue)]' : 'text-[var(--color-text-secondary)]'
            )}>
              {getActionDisplay()}
            </span>
          </div>
        </div>

        {/* Power toggle button */}
        <button
          type="button"
          onClick={() => {
            forwardHaptic();
            humidifier.toggle();
          }}
          disabled={humidifier.isUnavailable}
          className={cn(
            'w-14 h-14 rounded-full flex items-center justify-center',
            'transition-all duration-300',
            'active:scale-95',
            humidifier.isOn
              ? 'bg-[var(--color-woow-blue)] text-white shadow-[0_0_20px_rgba(97,131,252,0.4)] scale-105'
              : 'bg-white/10 text-[var(--color-text-secondary)] hover:bg-white/20',
            humidifier.isUnavailable && 'opacity-50 cursor-not-allowed grayscale'
          )}
        >
          <PowerIcon />
        </button>
      </div>

      {/* Section 2: Current Humidity Display */}
      {humidifier.currentHumidity !== undefined && (
        <div className={cn(
          'flex items-center justify-center gap-3 py-4 rounded-[20px]',
          'bg-white/70 backdrop-blur-sm border border-transparent',
          'woow-animate-fade-in'
        )}>
          <DropletIcon />
          <span className="text-[var(--color-text-secondary)] font-body">Current:</span>
          <span className="text-2xl font-semibold text-[var(--color-text-primary)] font-display">
            {humidifier.currentHumidity}%
          </span>
        </div>
      )}

      {/* Section 3: Target Humidity Slider */}
      {humidifier.isOn && humidifier.targetHumidity !== undefined && (
        <div className="space-y-3 woow-animate-fade-in">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] font-body">
              <DropletIcon />
              <span>Target Humidity</span>
            </div>
            <span className="text-lg font-semibold text-[var(--color-text-primary)] font-display">
              {displayHumidity}%
            </span>
          </div>
          <WoowControlSlider
            value={displayHumidity}
            min={humidifier.minHumidity}
            max={humidifier.maxHumidity}
            step={1}
            disabled={humidifier.isUnavailable}
            mode="start"
            tooltipMode="interaction"
            formatTooltip={(val) => `${Math.round(val)}%`}
            label="Target Humidity"
            onSliderMoved={handleHumiditySliderMoved}
            onValueChanged={handleHumiditySliderChanged}
            sliderColor="var(--color-woow-blue)"
            className="w-full"
          />
          <div className="flex justify-between text-xs text-[var(--color-text-tertiary)] px-1 font-body">
            <span>{humidifier.minHumidity}%</span>
            <span>{humidifier.maxHumidity}%</span>
          </div>
        </div>
      )}

      {/* Section 4: Mode Selector */}
      {humidifier.supportsModes && humidifier.availableModes.length > 0 && humidifier.isOn && (
        <div className="space-y-3 woow-animate-fade-in">
          <p className="text-sm font-medium text-[var(--color-text-secondary)] font-body">
            Mode
          </p>
          <div className="flex flex-wrap gap-2">
            {humidifier.availableModes.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  forwardHaptic();
                  humidifier.setMode(mode);
                }}
                disabled={humidifier.isUnavailable}
                className={cn(
                  'px-4 py-2 rounded-full',
                  'font-display font-medium text-sm',
                  'transition-all duration-200',
                  'active:scale-[0.95]',
                  humidifier.mode === mode
                    ? [
                        'bg-[var(--color-woow-blue)] text-white',
                        'shadow-[0_4px_14px_rgba(97,131,252,0.3)]',
                      ]
                    : [
                        'bg-white/70 backdrop-blur-sm',
                        'text-[var(--color-text-primary)]',
                        'border border-transparent',
                        'hover:bg-white/90',
                      ],
                  humidifier.isUnavailable && 'opacity-50 cursor-not-allowed'
                )}
              >
                {mode.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default WoowHumidifierEntityControls;

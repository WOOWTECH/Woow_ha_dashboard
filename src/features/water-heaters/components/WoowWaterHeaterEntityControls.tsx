'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useWaterHeaterControl } from '../hooks/useWaterHeaterControl';
import { WoowControlSlider } from '@/features/lights/components/WoowControlSlider';

/**
 * WoowWaterHeaterEntityControls - HA Core compatible water heater controls
 *
 * This component matches the structure of HA Core's more-info-water_heater:
 * 1. State header with current temperature
 * 2. Power toggle
 * 3. Target temperature slider
 * 4. Operation mode selector
 * 5. Away mode toggle
 */

// SVG Icons for water heater controls
const WaterHeaterIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,6V9L16,5L12,1V4A8,8 0 0,0 4,12C4,14.21 4.89,16.21 6.34,17.66L7.76,16.24C6.67,15.15 6,13.66 6,12A6,6 0 0,1 12,6M18,12C18,9.79 17.11,7.79 15.66,6.34L14.24,7.76C15.33,8.85 16,10.34 16,12A6,6 0 0,1 10,18V15L6,19L10,23V20A8,8 0 0,0 18,12Z" />
  </svg>
);

const ThermometerIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M15,13V5A3,3 0 0,0 12,2A3,3 0 0,0 9,5V13A5,5 0 0,0 7,17A5,5 0 0,0 12,22A5,5 0 0,0 17,17A5,5 0 0,0 15,13M12,4A1,1 0 0,1 13,5V8H11V5A1,1 0 0,1 12,4Z" />
  </svg>
);

const PowerIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

const HomeIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z" />
  </svg>
);

const PlaneIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M21,16V14L13,9V3.5A1.5,1.5 0 0,0 11.5,2A1.5,1.5 0 0,0 10,3.5V9L2,14V16L10,13.5V19L8,20.5V22L11.5,21L15,22V20.5L13,19V13.5L21,16Z" />
  </svg>
);

export interface WoowWaterHeaterEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowWaterHeaterEntityControls({
  entity,
  className,
}: WoowWaterHeaterEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const waterHeater = useWaterHeaterControl({ entity, callService });
  const [tempValue, setTempValue] = useState<number | undefined>(undefined);

  // Display temperature (use internal state while dragging)
  const displayTemp = tempValue ?? waterHeater.targetTemperature ?? waterHeater.minTemperature;

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Temperature slider handlers
  const handleTempSliderMoved = useCallback((value: number | undefined) => {
    if (value === undefined) {
      setTempValue(undefined);
    } else {
      setTempValue(Math.round(value));
    }
  }, []);

  const handleTempSliderChanged = useCallback((value: number) => {
    waterHeater.setTemperature(Math.round(value));
    setTempValue(undefined);
  }, [waterHeater]);

  // Handle toggle
  const handleToggle = useCallback(() => {
    forwardHaptic();
    if (waterHeater.isOn) {
      waterHeater.turnOff();
    } else {
      waterHeater.turnOn();
    }
  }, [waterHeater, forwardHaptic]);

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header + Power Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {waterHeater.friendlyName}
          </span>
          <div className="flex items-center gap-2">
            <span className={cn(
              waterHeater.isOn ? 'text-orange-500' : 'text-[var(--color-text-secondary)]'
            )}>
              <WaterHeaterIcon />
            </span>
            <span className={cn(
              'text-sm font-medium font-body capitalize',
              waterHeater.isOn ? 'text-orange-500' : 'text-[var(--color-text-secondary)]'
            )}>
              {waterHeater.state.replace(/_/g, ' ')}
            </span>
          </div>
        </div>

        {/* Power toggle button */}
        <button
          type="button"
          onClick={handleToggle}
          disabled={waterHeater.isUnavailable}
          className={cn(
            'w-14 h-14 rounded-full flex items-center justify-center',
            'transition-all duration-300',
            'active:scale-95',
            waterHeater.isOn
              ? 'bg-orange-500 text-white shadow-[0_0_20px_rgba(249,115,22,0.4)] scale-105'
              : 'bg-white/10 text-[var(--color-text-secondary)] hover:bg-white/20',
            waterHeater.isUnavailable && 'opacity-50 cursor-not-allowed grayscale'
          )}
        >
          <PowerIcon />
        </button>
      </div>

      {/* Section 2: Current Temperature Display */}
      {waterHeater.currentTemperature !== undefined && (
        <div className={cn(
          'flex items-center justify-center gap-3 py-4 rounded-[20px]',
          'bg-white/70 backdrop-blur-sm border border-transparent',
          'woow-animate-fade-in'
        )}>
          <ThermometerIcon />
          <span className="text-[var(--color-text-secondary)] font-body">Current:</span>
          <span className="text-2xl font-semibold text-[var(--color-text-primary)] font-display">
            {waterHeater.currentTemperature}{waterHeater.unit}
          </span>
        </div>
      )}

      {/* Section 3: Target Temperature Slider */}
      {waterHeater.supportsTargetTemperature && waterHeater.isOn && waterHeater.targetTemperature !== undefined && (
        <div className="space-y-3 woow-animate-fade-in">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] font-body">
              <ThermometerIcon />
              <span>Target Temperature</span>
            </div>
            <span className="text-lg font-semibold text-[var(--color-text-primary)] font-display">
              {displayTemp}{waterHeater.unit}
            </span>
          </div>
          <WoowControlSlider
            value={displayTemp}
            min={waterHeater.minTemperature}
            max={waterHeater.maxTemperature}
            step={1}
            disabled={waterHeater.isUnavailable}
            mode="start"
            tooltipMode="interaction"
            formatTooltip={(val) => `${Math.round(val)}${waterHeater.unit}`}
            label="Target Temperature"
            onSliderMoved={handleTempSliderMoved}
            onValueChanged={handleTempSliderChanged}
            sliderColor="#f97316"
            className="w-full"
          />
          <div className="flex justify-between text-xs text-[var(--color-text-tertiary)] px-1 font-body">
            <span>{waterHeater.minTemperature}{waterHeater.unit}</span>
            <span>{waterHeater.maxTemperature}{waterHeater.unit}</span>
          </div>
        </div>
      )}

      {/* Section 4: Operation Mode Selector */}
      {waterHeater.supportsOperationMode && waterHeater.operationList.length > 0 && waterHeater.isOn && (
        <div className="space-y-3 woow-animate-fade-in">
          <p className="text-sm font-medium text-[var(--color-text-secondary)] font-body">
            Operation Mode
          </p>
          <div className="flex flex-wrap gap-2">
            {waterHeater.operationList.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  forwardHaptic();
                  waterHeater.setOperationMode(mode);
                }}
                disabled={waterHeater.isUnavailable}
                className={cn(
                  'px-4 py-2 rounded-full',
                  'font-display font-medium text-sm',
                  'transition-all duration-200',
                  'active:scale-[0.95]',
                  waterHeater.operationMode === mode
                    ? [
                        'bg-orange-500 text-white',
                        'shadow-[0_4px_14px_rgba(249,115,22,0.3)]',
                      ]
                    : [
                        'bg-white/70 backdrop-blur-sm',
                        'text-[var(--color-text-primary)]',
                        'border border-transparent',
                        'hover:bg-white/90',
                      ],
                  waterHeater.isUnavailable && 'opacity-50 cursor-not-allowed'
                )}
              >
                {mode.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Section 5: Away Mode Toggle */}
      {waterHeater.supportsAwayMode && waterHeater.isOn && (
        <div className={cn(
          'flex items-center justify-between p-4 rounded-[20px]',
          'bg-white/70 backdrop-blur-sm border border-transparent',
          'woow-animate-fade-in'
        )}>
          <div className="flex items-center gap-3">
            <span className={cn(
              waterHeater.isAwayMode ? 'text-sky-500' : 'text-[var(--color-text-secondary)]'
            )}>
              {waterHeater.isAwayMode ? <PlaneIcon /> : <HomeIcon />}
            </span>
            <span className="text-sm font-medium text-[var(--color-text-secondary)] font-body">
              Away Mode
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              waterHeater.toggleAwayMode();
            }}
            disabled={waterHeater.isUnavailable}
            className={cn(
              'px-4 py-2 rounded-full',
              'font-display font-medium text-sm',
              'transition-all duration-200',
              'active:scale-[0.95]',
              waterHeater.isAwayMode
                ? [
                    'bg-sky-500 text-white',
                    'shadow-[0_4px_14px_rgba(14,165,233,0.3)]',
                  ]
                : [
                    'bg-white/60 backdrop-blur-sm',
                    'text-[var(--color-text-secondary)]',
                    'border border-transparent',
                    'hover:bg-white/90',
                  ],
              waterHeater.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            {waterHeater.isAwayMode ? 'Away' : 'Home'}
          </button>
        </div>
      )}
    </div>
  );
}

export default WoowWaterHeaterEntityControls;

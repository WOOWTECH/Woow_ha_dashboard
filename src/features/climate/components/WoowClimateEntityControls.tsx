'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useClimateControl, HVACMode } from '../hooks/useClimateControl';
import { WoowControlSlider } from '@/features/lights/components/WoowControlSlider';

/**
 * WoowClimateEntityControls - HA Core compatible climate controls
 *
 * This component matches the structure of HA Core's more-info-climate:
 * 1. Current readings (temperature, humidity)
 * 2. Temperature control slider
 * 3. HVAC mode selector
 * 4. Fan/Preset/Swing mode selectors (if supported)
 * 5. Humidity control (if supported)
 */

// SVG Icons for HVAC modes
const HeatIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2M14.5 17.5C14.22 17.74 13.76 18 13.4 18.1C12.28 18.5 11.16 17.94 10.5 17.28C11.69 17 12.4 16.12 12.61 15.23C12.78 14.43 12.46 13.77 12.33 13C12.21 12.26 12.23 11.63 12.5 10.94C12.69 11.32 12.89 11.7 13.13 12C13.9 13 15.11 13.44 15.37 14.8C15.41 14.94 15.43 15.08 15.43 15.23C15.46 16.05 15.1 16.95 14.5 17.5H14.5Z" />
  </svg>
);

const CoolIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z" />
  </svg>
);

const AutoIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,6V9L16,5L12,1V4A8,8 0 0,0 4,12C4,13.57 4.46,15.03 5.24,16.26L6.7,14.8C6.25,13.97 6,13 6,12A6,6 0 0,1 12,6M18.76,7.74L17.3,9.2C17.74,10.04 18,11 18,12A6,6 0 0,1 12,18V15L8,19L12,23V20A8,8 0 0,0 20,12C20,10.43 19.54,8.97 18.76,7.74Z" />
  </svg>
);

const FanIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z" />
  </svg>
);

const DryIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z" />
  </svg>
);

const OffIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

const HumidityIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25Z" />
  </svg>
);

const HVAC_MODE_CONFIG: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  [HVACMode.HEAT]: { icon: <HeatIcon />, label: 'Heat', color: 'text-orange-500' },
  [HVACMode.COOL]: { icon: <CoolIcon />, label: 'Cool', color: 'text-blue-500' },
  [HVACMode.HEAT_COOL]: { icon: <AutoIcon />, label: 'Auto', color: 'text-purple-500' },
  [HVACMode.AUTO]: { icon: <AutoIcon />, label: 'Auto', color: 'text-purple-500' },
  [HVACMode.DRY]: { icon: <DryIcon />, label: 'Dry', color: 'text-cyan-500' },
  [HVACMode.FAN_ONLY]: { icon: <FanIcon />, label: 'Fan', color: 'text-green-500' },
  [HVACMode.OFF]: { icon: <OffIcon />, label: 'Off', color: 'text-gray-500' },
};

export interface WoowClimateEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowClimateEntityControls({
  entity,
  className,
}: WoowClimateEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const climate = useClimateControl({ entity, callService });
  const [tempValue, setTempValue] = useState<number | undefined>(undefined);

  // Temperature slider value (use internal state while dragging)
  const displayTemp = tempValue ?? climate.targetTemperature;

  const handleTempSliderMoved = useCallback((value: number | undefined) => {
    if (value === undefined) {
      setTempValue(undefined);
    } else {
      const temp = climate.minTemp + (value / 100) * (climate.maxTemp - climate.minTemp);
      setTempValue(Math.round(temp * 2) / 2); // Round to nearest 0.5
    }
  }, [climate.minTemp, climate.maxTemp]);

  const handleTempSliderChanged = useCallback((value: number) => {
    const temp = climate.minTemp + (value / 100) * (climate.maxTemp - climate.minTemp);
    const roundedTemp = Math.round(temp * 2) / 2;
    climate.setTemperature(roundedTemp);
    setTempValue(undefined);
  }, [climate]);

  // Convert temperature to percentage for slider
  const tempPercentage = displayTemp !== undefined
    ? ((displayTemp - climate.minTemp) / (climate.maxTemp - climate.minTemp)) * 100
    : undefined;

  const currentModeConfig = HVAC_MODE_CONFIG[climate.hvacMode] ?? HVAC_MODE_CONFIG[HVACMode.OFF];

  // Determine thermal state for styling
  const isHeating = climate.hvacMode === HVACMode.HEAT || climate.hvacAction === 'heating';
  const isCooling = climate.hvacMode === HVACMode.COOL || climate.hvacAction === 'cooling';
  const thermalClass = isHeating ? 'heating' : isCooling ? 'cooling' : '';

  return (
    <div className={cn('woow-entity-controls woow-entity-climate flex flex-col gap-6', className)}>
      {/* Section 1: State Header with thermal indicator */}
      <div className="flex items-center justify-between woow-animate-slide-up">
        <div className="flex flex-col gap-1.5">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {climate.friendlyName}
          </span>
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium font-body w-fit',
            'transition-all duration-300',
            isHeating && 'bg-gradient-to-r from-red-100 to-orange-100 text-red-700',
            isCooling && 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700',
            !isHeating && !isCooling && 'bg-white/60 text-[var(--color-text-secondary)]'
          )}>
            <span className={cn(
              'transition-colors duration-300',
              isHeating && 'text-orange-500',
              isCooling && 'text-blue-500'
            )}>
              {currentModeConfig.icon}
            </span>
            {currentModeConfig.label}
            {climate.hvacAction && climate.hvacAction !== climate.hvacMode && (
              <span className="text-xs opacity-70">
                • {climate.hvacAction}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Temperature Display - Enhanced thermal visualization */}
      <div className={cn(
        'woow-temp-display woow-animate-scale-in woow-delay-1',
        'flex items-center justify-center gap-10 py-6'
      )}
        style={{
          '--temp-gradient': isHeating
            ? 'linear-gradient(90deg, #F97316 0%, #EF4444 100%)'
            : isCooling
            ? 'linear-gradient(90deg, #06B6D4 0%, #3B82F6 100%)'
            : 'linear-gradient(90deg, #94A3B8 0%, #64748B 100%)'
        } as React.CSSProperties}
      >
        {/* Current Temperature */}
        <div className="text-center">
          <p className="woow-label mb-2">Current</p>
          <p className={cn(
            'woow-temp-value',
            thermalClass
          )}>
            {climate.currentTemperature !== undefined
              ? `${climate.currentTemperature}`
              : '—'}
            <span className="text-2xl opacity-60">{climate.unit}</span>
          </p>
        </div>

        {/* Divider */}
        {!climate.isOff && displayTemp !== undefined && (
          <div className="w-px h-16 bg-gradient-to-b from-transparent via-black/10 to-transparent" />
        )}

        {/* Target Temperature (if not off) */}
        {!climate.isOff && displayTemp !== undefined && (
          <div className="text-center">
            <p className="woow-label mb-2">Target</p>
            <p className={cn(
              'woow-temp-value',
              thermalClass
            )}>
              {displayTemp}
              <span className="text-2xl opacity-60">{climate.unit}</span>
            </p>
          </div>
        )}
      </div>

      {/* Section 3: Temperature Slider - Enhanced thermal gradient */}
      {!climate.isOff && climate.supportsTargetTemp && !climate.isRangeMode && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-2">
          <div className="flex justify-between woow-label px-1">
            <span>{climate.minTemp}{climate.unit}</span>
            <span>{climate.maxTemp}{climate.unit}</span>
          </div>
          <WoowControlSlider
            value={tempPercentage}
            min={0}
            max={100}
            step={1}
            disabled={climate.isUnavailable}
            mode="cursor"
            tooltipMode="interaction"
            formatTooltip={(pct) => {
              const temp = climate.minTemp + (pct / 100) * (climate.maxTemp - climate.minTemp);
              return `${Math.round(temp * 2) / 2}${climate.unit}`;
            }}
            label="Target Temperature"
            onSliderMoved={handleTempSliderMoved}
            onValueChanged={handleTempSliderChanged}
            className="w-full"
            backgroundSlot={
              <div
                className="absolute inset-0 rounded-[20px] overflow-hidden"
                style={{
                  background: `linear-gradient(90deg,
                    rgba(59, 130, 246, 0.7) 0%,
                    rgba(96, 165, 250, 0.5) 20%,
                    rgba(255, 255, 255, 0.9) 50%,
                    rgba(251, 191, 36, 0.5) 80%,
                    rgba(249, 115, 22, 0.7) 100%)`,
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)',
                }}
              />
            }
          />
        </div>
      )}

      {/* Section 4: HVAC Mode Selector - Enhanced thermal buttons */}
      {climate.hvacModes.length > 0 && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-3">
          <p className="woow-label px-1">Mode</p>
          <div className="flex flex-wrap gap-2">
            {climate.hvacModes.map((mode) => {
              const config = HVAC_MODE_CONFIG[mode] ?? { icon: <OffIcon />, label: mode, color: 'text-gray-500' };
              const isActive = climate.hvacMode === mode;

              // Determine thermal class for active state
              const getThermalClass = () => {
                if (!isActive) return '';
                switch (mode) {
                  case HVACMode.HEAT: return 'heat';
                  case HVACMode.COOL: return 'cool';
                  case HVACMode.HEAT_COOL:
                  case HVACMode.AUTO: return 'auto';
                  case HVACMode.FAN_ONLY: return 'fan';
                  case HVACMode.DRY: return 'dry';
                  default: return 'off';
                }
              };

              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => climate.setHvacMode(mode)}
                  disabled={climate.isUnavailable}
                  aria-label={`Set HVAC mode to ${config.label}`}
                  aria-pressed={isActive}
                  className={cn(
                    'woow-hvac-btn',
                    isActive && `active ${getThermalClass()}`,
                    climate.isUnavailable && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <span className="icon" aria-hidden="true">{config.icon}</span>
                  <span>{config.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 5: Fan Mode Selector */}
      {climate.supportsFanMode && climate.fanModes.length > 0 && !climate.isOff && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-4">
          <p className="woow-label px-1">Fan Mode</p>
          <select
            value={climate.currentFanMode ?? ''}
            onChange={(e) => climate.setFanMode(e.target.value)}
            disabled={climate.isUnavailable}
            className={cn(
              'woow-select',
              climate.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            {climate.fanModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode.charAt(0).toUpperCase() + mode.slice(1).replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Section 6: Preset Mode Selector */}
      {climate.supportsPresetMode && climate.presetModes.length > 0 && !climate.isOff && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-5">
          <p className="woow-label px-1">Preset</p>
          <div className="flex flex-wrap gap-2">
            {climate.presetModes.map((preset) => {
              const isActive = climate.currentPresetMode === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => climate.setPresetMode(preset)}
                  disabled={climate.isUnavailable}
                  aria-label={`Set preset to ${preset.charAt(0).toUpperCase() + preset.slice(1).replace(/_/g, ' ')}`}
                  aria-pressed={isActive}
                  className={cn(
                    'woow-mode-btn',
                    isActive && 'active',
                    climate.isUnavailable && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {preset.charAt(0).toUpperCase() + preset.slice(1).replace(/_/g, ' ')}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 7: Humidity Control */}
      {climate.supportsTargetHumidity && !climate.isOff && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-6">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 woow-label">
              <span className="text-cyan-500"><HumidityIcon /></span>
              <span>Humidity</span>
            </div>
            <div className="flex items-center gap-2">
              {climate.currentHumidity !== undefined && (
                <span className="text-sm text-[var(--color-text-secondary)] font-body">
                  {climate.currentHumidity}%
                </span>
              )}
              {climate.targetHumidity !== undefined && (
                <span className="woow-value-badge">
                  {climate.targetHumidity}%
                </span>
              )}
            </div>
          </div>
          {climate.targetHumidity !== undefined && (
            <WoowControlSlider
              value={((climate.targetHumidity - climate.minHumidity) / (climate.maxHumidity - climate.minHumidity)) * 100}
              min={0}
              max={100}
              step={1}
              disabled={climate.isUnavailable}
              mode="start"
              tooltipMode="interaction"
              formatTooltip={(pct) => {
                const humidity = climate.minHumidity + (pct / 100) * (climate.maxHumidity - climate.minHumidity);
                return `${Math.round(humidity)}%`;
              }}
              label="Target Humidity"
              onValueChanged={(pct) => {
                const humidity = climate.minHumidity + (pct / 100) * (climate.maxHumidity - climate.minHumidity);
                climate.setHumidity(Math.round(humidity));
              }}
              sliderColor="#06B6D4"
              className="w-full"
            />
          )}
        </div>
      )}
    </div>
  );
}

export default WoowClimateEntityControls;

'use client';

import React, { useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { WoowControlSlider } from './WoowControlSlider';

/**
 * WoowColorTempPicker - HA Core compatible color temperature picker
 *
 * Replicates light-color-temp-picker behavior:
 * - Uses mireds internally (HA Core format)
 * - Displays Kelvin in tooltip for user understanding
 * - Cool blue (high K) to warm orange (low K) gradient
 * - Cursor mode slider (position indicator only)
 */

export interface WoowColorTempPickerProps {
  /** Color temperature in mireds */
  colorTemp?: number;
  /** Minimum mireds (warmest, ~6500K default) */
  minMireds?: number;
  /** Maximum mireds (coolest, ~2000K default) */
  maxMireds?: number;
  /** Disable interactions */
  disabled?: boolean;
  /** Vertical orientation */
  vertical?: boolean;
  /** Called with final color temp in mireds */
  onColorTempChange?: (colorTemp: number) => void;
  /** Called during drag with current color temp, undefined on release */
  onColorTempChanging?: (colorTemp: number | undefined) => void;
  /** Additional CSS classes */
  className?: string;
}

// HA Core defaults
const DEFAULT_MIN_MIREDS = 153; // ~6500K (cool daylight)
const DEFAULT_MAX_MIREDS = 500; // ~2000K (warm incandescent)

export function WoowColorTempPicker({
  colorTemp,
  minMireds = DEFAULT_MIN_MIREDS,
  maxMireds = DEFAULT_MAX_MIREDS,
  disabled = false,
  vertical = false,
  onColorTempChange,
  onColorTempChanging,
  className,
}: WoowColorTempPickerProps) {
  // Convert mireds to percentage (0-100)
  // Note: Lower mireds = cooler (higher K), so we DON'T invert
  const percentage = useMemo(() => {
    if (colorTemp === undefined) return undefined;
    return ((colorTemp - minMireds) / (maxMireds - minMireds)) * 100;
  }, [colorTemp, minMireds, maxMireds]);

  // Convert percentage back to mireds
  const handleValueChanged = useCallback(
    (value: number) => {
      const miredValue = Math.round(
        minMireds + (value / 100) * (maxMireds - minMireds)
      );
      onColorTempChange?.(miredValue);
    },
    [minMireds, maxMireds, onColorTempChange]
  );

  const handleSliderMoved = useCallback(
    (value: number | undefined) => {
      if (value === undefined) {
        onColorTempChanging?.(undefined);
      } else {
        const miredValue = Math.round(
          minMireds + (value / 100) * (maxMireds - minMireds)
        );
        onColorTempChanging?.(miredValue);
      }
    },
    [minMireds, maxMireds, onColorTempChanging]
  );

  // Format tooltip as Kelvin (more user-friendly than mireds)
  const formatTooltip = useCallback(
    (percentValue: number) => {
      const miredValue = Math.round(
        minMireds + (percentValue / 100) * (maxMireds - minMireds)
      );
      const kelvin = Math.round(1000000 / miredValue);
      return `${kelvin}K`;
    },
    [minMireds, maxMireds]
  );

  // Temperature gradient - matches HA Core light-color-temp-picker
  // Cool blue (left/bottom) -> White (middle) -> Warm orange (right/top)
  const temperatureGradient = useMemo(() => {
    const coolColor = 'rgb(166, 209, 255)';   // Cool daylight blue
    const neutralColor = 'rgb(255, 255, 255)'; // Pure white
    const warmColor = 'rgb(255, 160, 0)';      // Warm incandescent orange

    return vertical
      ? `linear-gradient(0deg, ${coolColor} 0%, ${neutralColor} 50%, ${warmColor} 100%)`
      : `linear-gradient(90deg, ${coolColor} 0%, ${neutralColor} 50%, ${warmColor} 100%)`;
  }, [vertical]);

  return (
    <WoowControlSlider
      value={percentage}
      min={0}
      max={100}
      step={1}
      disabled={disabled}
      vertical={vertical}
      showHandle={true}
      mode="cursor" // Cursor mode for color temp - matches HA Core
      tooltipMode="interaction"
      formatTooltip={formatTooltip}
      label="Color Temperature"
      onValueChanged={handleValueChanged}
      onSliderMoved={handleSliderMoved}
      className={cn(
        vertical ? 'min-h-[200px]' : 'min-w-[200px]',
        className
      )}
      backgroundSlot={
        <div
          className="absolute inset-0 rounded-[20px]"
          style={{ background: temperatureGradient }}
        />
      }
    />
  );
}

export default WoowColorTempPicker;

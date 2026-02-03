'use client';

import React, { useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { WoowControlSlider } from './WoowControlSlider';

/**
 * WoowLightBrightnessControl - HA Core compatible brightness slider
 *
 * Replicates ha-state-control-light-brightness behavior:
 * - Converts between HA brightness (0-255) and percentage (0-100)
 * - Shows yellow/amber gradient for brightness
 * - Disabled state with grayscale filter
 */

export interface WoowLightBrightnessControlProps {
  /** Brightness value (0-255, HA Core format) */
  brightness?: number;
  /** Disable interactions */
  disabled?: boolean;
  /** Vertical orientation */
  vertical?: boolean;
  /** Called with final brightness value (0-255) */
  onBrightnessChange?: (brightness: number) => void;
  /** Called during drag with current brightness, undefined on release */
  onBrightnessChanging?: (brightness: number | undefined) => void;
  /** Additional CSS classes */
  className?: string;
}

export function WoowLightBrightnessControl({
  brightness,
  disabled = false,
  vertical = false,
  onBrightnessChange,
  onBrightnessChanging,
  className,
}: WoowLightBrightnessControlProps) {
  // Convert HA brightness (0-255) to percentage (0-100)
  const percentage = useMemo(() => {
    if (brightness === undefined) return undefined;
    return Math.round((brightness / 255) * 100);
  }, [brightness]);

  // Convert percentage back to HA brightness
  const handleValueChanged = useCallback(
    (value: number) => {
      const haBrightness = Math.round((value / 100) * 255);
      onBrightnessChange?.(haBrightness);
    },
    [onBrightnessChange]
  );

  const handleSliderMoved = useCallback(
    (value: number | undefined) => {
      if (value === undefined) {
        onBrightnessChanging?.(undefined);
      } else {
        const haBrightness = Math.round((value / 100) * 255);
        onBrightnessChanging?.(haBrightness);
      }
    },
    [onBrightnessChanging]
  );

  // Format tooltip as percentage
  const formatTooltip = useCallback((value: number) => {
    return `${Math.round(value)}%`;
  }, []);

  // Brightness gradient - warm yellow to white
  const brightnessGradient = useMemo(() => {
    // Woowtech yellow gradient matching brand
    return vertical
      ? 'linear-gradient(0deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.8) 100%)'
      : 'linear-gradient(90deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.8) 100%)';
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
      mode="start"
      tooltipMode="interaction"
      formatTooltip={formatTooltip}
      label="Brightness"
      onValueChanged={handleValueChanged}
      onSliderMoved={handleSliderMoved}
      // Woowtech yellow for brightness
      sliderColor="var(--color-woow-yellow)"
      className={cn(
        vertical ? 'min-h-[200px]' : 'min-w-[200px]',
        className
      )}
      backgroundSlot={
        <div
          className="absolute inset-0 rounded-[20px]"
          style={{ background: brightnessGradient }}
        />
      }
    />
  );
}

export default WoowLightBrightnessControl;

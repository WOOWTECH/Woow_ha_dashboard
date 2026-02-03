'use client';

import React, { useCallback } from 'react';
import { cn } from '@/lib/utils';
import { ControlSlider } from './ControlSlider';

export interface LightBrightnessSliderProps {
  brightness?: number;
  disabled?: boolean;
  showHandle?: boolean;
  vertical?: boolean;
  onBrightnessChange?: (brightness: number) => void;
  onBrightnessChanging?: (brightness: number | undefined) => void;
  className?: string;
}

export function LightBrightnessSlider({
  brightness,
  disabled = false,
  showHandle = true,
  vertical = false,
  onBrightnessChange,
  onBrightnessChanging,
  className,
}: LightBrightnessSliderProps) {
  const brightnessPercent =
    brightness !== undefined ? Math.round((brightness / 255) * 100) : undefined;

  const handleValueChanged = useCallback(
    (value: number) => {
      const brightnessValue = Math.round((value / 100) * 255);
      onBrightnessChange?.(brightnessValue);
    },
    [onBrightnessChange]
  );

  const handleSliderMoved = useCallback(
    (value: number | undefined) => {
      if (value === undefined) {
        onBrightnessChanging?.(undefined);
      } else {
        const brightnessValue = Math.round((value / 100) * 255);
        onBrightnessChanging?.(brightnessValue);
      }
    },
    [onBrightnessChanging]
  );

  return (
    <ControlSlider
      value={brightnessPercent}
      min={0}
      max={100}
      step={1}
      disabled={disabled}
      vertical={vertical}
      showHandle={showHandle}
      mode="start"
      unit="%"
      tooltipMode="interaction"
      label="Brightness"
      onValueChanged={handleValueChanged}
      onSliderMoved={handleSliderMoved}
      sliderColor="var(--color-woow-yellow)"
      backgroundColor="rgba(245, 158, 11, 0.15)"
      className={cn(
        vertical ? 'min-h-[200px]' : 'min-w-[200px]',
        className
      )}
      backgroundSlot={
        <div
          className="absolute inset-0 rounded-[20px]"
          style={{
            background: `linear-gradient(${vertical ? '0deg' : '90deg'}, 
              rgba(245, 158, 11, 0.1) 0%, 
              rgba(245, 158, 11, 0.3) 100%)`,
          }}
        />
      }
    />
  );
}

export default LightBrightnessSlider;

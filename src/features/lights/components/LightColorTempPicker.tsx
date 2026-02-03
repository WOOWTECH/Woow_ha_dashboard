'use client';

import React, { useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ControlSlider } from './ControlSlider';

export interface LightColorTempPickerProps {
  colorTemp?: number;
  minMireds?: number;
  maxMireds?: number;
  disabled?: boolean;
  vertical?: boolean;
  onColorTempChange?: (colorTemp: number) => void;
  onColorTempChanging?: (colorTemp: number | undefined) => void;
  className?: string;
}

const DEFAULT_MIN_MIREDS = 153;
const DEFAULT_MAX_MIREDS = 500;

export function LightColorTempPicker({
  colorTemp,
  minMireds = DEFAULT_MIN_MIREDS,
  maxMireds = DEFAULT_MAX_MIREDS,
  disabled = false,
  vertical = false,
  onColorTempChange,
  onColorTempChanging,
  className,
}: LightColorTempPickerProps) {
  const percentage = useMemo(() => {
    if (colorTemp === undefined) return undefined;
    return ((colorTemp - minMireds) / (maxMireds - minMireds)) * 100;
  }, [colorTemp, minMireds, maxMireds]);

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

  const formatKelvin = useCallback(
    (percentValue: number) => {
      const miredValue = Math.round(
        minMireds + (percentValue / 100) * (maxMireds - minMireds)
      );
      const kelvin = Math.round(1000000 / miredValue);
      return `${kelvin}K`;
    },
    [minMireds, maxMireds]
  );

  const temperatureGradient = useMemo(() => {
    const warmColor = 'rgb(255, 160, 0)';
    const neutralColor = 'rgb(255, 255, 255)';
    const coolColor = 'rgb(166, 209, 255)';

    return vertical
      ? `linear-gradient(0deg, ${coolColor} 0%, ${neutralColor} 50%, ${warmColor} 100%)`
      : `linear-gradient(90deg, ${coolColor} 0%, ${neutralColor} 50%, ${warmColor} 100%)`;
  }, [vertical]);

  return (
    <ControlSlider
      value={percentage}
      min={0}
      max={100}
      step={1}
      disabled={disabled}
      vertical={vertical}
      showHandle={true}
      mode="cursor"
      tooltipMode="interaction"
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

export default LightColorTempPicker;

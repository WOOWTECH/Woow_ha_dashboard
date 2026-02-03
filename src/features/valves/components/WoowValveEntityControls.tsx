'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useValveControl } from '../hooks/useValveControl';
import { WoowControlSlider } from '@/features/lights/components/WoowControlSlider';

/**
 * WoowValveEntityControls - HA Core compatible valve controls
 *
 * This component matches the structure of HA Core's more-info-valve:
 * 1. State header with device class icon (water/gas)
 * 2. Large status indicator
 * 3. Position slider (if supported)
 * 4. Open/Close/Stop buttons
 */

// SVG Icons for valve controls
const WaterValveIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25Z" />
  </svg>
);

const GasValveIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,12.9L7.09,8L12,3.1L16.91,8M12,22L7.09,17.1L12,12.2L16.91,17.1M12,2L2,12L12,22L22,12L12,2Z" />
  </svg>
);

const GenericValveIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22,13H20V11H22V13M20,17H22V15H20V17M12,3L2,12H5V20H19V12H22L12,3M17,18H7V10.19L12,5.69L17,10.19V18M10,11H14V9H10V11Z" />
  </svg>
);

const OpenIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" />
  </svg>
);

const StopIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18,18H6V6H18V18Z" />
  </svg>
);

export interface WoowValveEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowValveEntityControls({
  entity,
  className,
}: WoowValveEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const valve = useValveControl({ entity, callService });
  const [positionValue, setPositionValue] = useState<number | undefined>(undefined);

  // Display position (use internal state while dragging)
  const displayPosition = positionValue ?? valve.currentPosition ?? 0;

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Position slider handlers
  const handlePositionSliderMoved = useCallback((value: number | undefined) => {
    if (value === undefined) {
      setPositionValue(undefined);
    } else {
      setPositionValue(Math.round(value));
    }
  }, []);

  const handlePositionSliderChanged = useCallback((value: number) => {
    valve.setPosition(Math.round(value));
    setPositionValue(undefined);
  }, [valve]);

  // Get status display info
  const getStatusInfo = () => {
    if (valve.isOpen) {
      return {
        text: 'Open',
        color: valve.isGasValve ? 'text-amber-500' : 'text-sky-500',
        bgColor: valve.isGasValve ? 'bg-amber-500/10' : 'bg-sky-500/10',
        borderColor: valve.isGasValve ? 'border-amber-500/30' : 'border-sky-500/30',
      };
    }
    if (valve.isClosed) {
      return {
        text: 'Closed',
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/30',
      };
    }
    if (valve.isOpening) {
      return {
        text: 'Opening...',
        color: 'text-[var(--color-woow-blue)]',
        bgColor: 'bg-[rgba(97,131,252,0.1)]',
        borderColor: 'border-[rgba(97,131,252,0.3)]',
      };
    }
    if (valve.isClosing) {
      return {
        text: 'Closing...',
        color: 'text-[var(--color-woow-blue)]',
        bgColor: 'bg-[rgba(97,131,252,0.1)]',
        borderColor: 'border-[rgba(97,131,252,0.3)]',
      };
    }
    return {
      text: valve.state.charAt(0).toUpperCase() + valve.state.slice(1).replace(/_/g, ' '),
      color: 'text-[var(--color-text-secondary)]',
      bgColor: 'bg-white/10',
      borderColor: 'border-white/20',
    };
  };

  const statusInfo = getStatusInfo();
  const isTransitioning = valve.isOpening || valve.isClosing;

  // Get device icon
  const DeviceIcon = valve.isWaterValve
    ? WaterValveIcon
    : valve.isGasValve
    ? GasValveIcon
    : GenericValveIcon;

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header */}
      <div className="flex flex-col gap-1">
        <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
          {valve.friendlyName}
        </span>
        {valve.deviceClass && (
          <span className="text-xs text-[var(--color-text-tertiary)] font-body capitalize">
            {valve.deviceClass} valve
          </span>
        )}
      </div>

      {/* Section 2: Large Status Indicator */}
      <div className={cn(
        'flex flex-col items-center py-8 rounded-[20px] border-2 transition-all duration-300',
        statusInfo.bgColor,
        statusInfo.borderColor,
        'woow-animate-fade-in'
      )}>
        <div className={cn(
          'mb-4 transition-all duration-300',
          statusInfo.color,
          isTransitioning && 'animate-pulse'
        )}>
          <DeviceIcon />
        </div>
        <p className={cn(
          'text-2xl font-semibold font-display',
          statusInfo.color
        )}>
          {statusInfo.text}
        </p>
        {valve.currentPosition !== undefined && (
          <p className="text-sm text-[var(--color-text-secondary)] mt-2 font-body">
            Position: {valve.currentPosition}%
          </p>
        )}
      </div>

      {/* Section 3: Position Slider */}
      {valve.supportsSetPosition && (
        <div className="space-y-3 woow-animate-fade-in">
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-medium text-[var(--color-text-secondary)] font-body">
              Position
            </span>
            <span className="text-lg font-semibold text-[var(--color-text-primary)] font-display">
              {displayPosition}%
            </span>
          </div>
          <WoowControlSlider
            value={displayPosition}
            min={0}
            max={100}
            step={1}
            disabled={valve.isUnavailable}
            mode="start"
            tooltipMode="interaction"
            formatTooltip={(val) => `${Math.round(val)}%`}
            label="Valve Position"
            onSliderMoved={handlePositionSliderMoved}
            onValueChanged={handlePositionSliderChanged}
            sliderColor={valve.isGasValve ? '#f59e0b' : 'var(--color-woow-blue)'}
            className="w-full"
          />
        </div>
      )}

      {/* Section 4: Open/Close/Stop Buttons */}
      <div className="flex gap-3 woow-animate-fade-in">
        {valve.supportsOpen && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              valve.open();
            }}
            disabled={valve.isUnavailable || valve.isOpen || isTransitioning}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-4 rounded-[20px]',
              'font-display font-semibold',
              'transition-all duration-300',
              'active:scale-[0.97]',
              valve.isOpen
                ? valve.isGasValve
                  ? [
                      'bg-amber-500 text-white',
                      'shadow-[0_4px_20px_rgba(245,158,11,0.4)]',
                    ]
                  : [
                      'bg-sky-500 text-white',
                      'shadow-[0_4px_20px_rgba(14,165,233,0.4)]',
                    ]
                : [
                    'bg-white/70 backdrop-blur-sm',
                    'text-[var(--color-text-primary)]',
                    'border border-transparent',
                    'hover:bg-white/90',
                  ],
              (valve.isUnavailable || isTransitioning) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <OpenIcon />
            Open
          </button>
        )}

        {valve.supportsStop && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              valve.stop();
            }}
            disabled={valve.isUnavailable || !isTransitioning}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-4 rounded-[20px]',
              'font-display font-semibold',
              'transition-all duration-300',
              'active:scale-[0.97]',
              'bg-white/70 backdrop-blur-sm',
              'text-[var(--color-text-primary)]',
              'border border-transparent',
              'hover:bg-white/90',
              (valve.isUnavailable || !isTransitioning) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <StopIcon />
            Stop
          </button>
        )}

        {valve.supportsClose && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              valve.close();
            }}
            disabled={valve.isUnavailable || valve.isClosed || isTransitioning}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-4 rounded-[20px]',
              'font-display font-semibold',
              'transition-all duration-300',
              'active:scale-[0.97]',
              valve.isClosed
                ? [
                    'bg-emerald-500 text-white',
                    'shadow-[0_4px_20px_rgba(16,185,129,0.4)]',
                  ]
                : [
                    'bg-white/70 backdrop-blur-sm',
                    'text-[var(--color-text-primary)]',
                    'border border-transparent',
                    'hover:bg-white/90',
                  ],
              (valve.isUnavailable || isTransitioning) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <CloseIcon />
            Close
          </button>
        )}
      </div>

      {/* Safety Warning for Gas Valves */}
      {valve.isGasValve && (
        <div className={cn(
          'flex items-center gap-3 p-4 rounded-[20px]',
          'bg-amber-500/10 border border-amber-500/30',
          'woow-animate-fade-in'
        )}>
          <span className="text-amber-500">
            <GasValveIcon />
          </span>
          <p className="text-sm text-amber-700 dark:text-amber-300 font-body">
            This is a gas valve. Exercise caution when operating.
          </p>
        </div>
      )}
    </div>
  );
}

export default WoowValveEntityControls;

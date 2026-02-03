'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useCoverControl } from '../hooks/useCoverControl';
import { WoowControlSlider } from '@/features/lights/components/WoowControlSlider';

/**
 * WoowCoverEntityControls - HA Core compatible cover controls
 *
 * This component matches the structure of HA Core's more-info-cover:
 * 1. State header (name + position %)
 * 2. Position slider (if supported)
 * 3. Open/Stop/Close buttons
 * 4. Tilt controls (if supported)
 */

// SVG Icons for cover controls
const OpenIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
  </svg>
);

const StopIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18,18H6V6H18V18Z" />
  </svg>
);

const TiltOpenIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3L2,12H5V20H19V12H22L12,3M12,8.75A2.25,2.25 0 0,1 14.25,11A2.25,2.25 0 0,1 12,13.25A2.25,2.25 0 0,1 9.75,11A2.25,2.25 0 0,1 12,8.75Z" />
  </svg>
);

const TiltCloseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3L2,12H5V20H19V12H22L12,3M7,18V13H17V18H7Z" />
  </svg>
);

export interface WoowCoverEntityControlsProps {
  entity: HassEntity;
  features?: number;
  className?: string;
}

export function WoowCoverEntityControls({
  entity,
  className,
}: WoowCoverEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const cover = useCoverControl({ entity, callService });
  const [positionValue, setPositionValue] = useState<number | undefined>(undefined);
  const [tiltValue, setTiltValue] = useState<number | undefined>(undefined);

  // Display position (use internal state while dragging)
  const displayPosition = positionValue ?? cover.position;
  const displayTilt = tiltValue ?? cover.tiltPosition;

  // Position slider handlers
  const handlePositionSliderMoved = useCallback((value: number | undefined) => {
    if (value === undefined) {
      setPositionValue(undefined);
    } else {
      setPositionValue(Math.round(value));
    }
  }, []);

  const handlePositionSliderChanged = useCallback((value: number) => {
    cover.setPosition(Math.round(value));
    setPositionValue(undefined);
  }, [cover]);

  // Tilt slider handlers
  const handleTiltSliderMoved = useCallback((value: number | undefined) => {
    if (value === undefined) {
      setTiltValue(undefined);
    } else {
      setTiltValue(Math.round(value));
    }
  }, []);

  const handleTiltSliderChanged = useCallback((value: number) => {
    cover.setTiltPosition(Math.round(value));
    setTiltValue(undefined);
  }, [cover]);

  // State display
  const stateDisplay = cover.isOpening
    ? 'Opening...'
    : cover.isClosing
      ? 'Closing...'
      : cover.isOpen
        ? 'Open'
        : cover.isClosed
          ? 'Closed'
          : cover.state.charAt(0).toUpperCase() + cover.state.slice(1);

  return (
    <div className={cn('woow-entity-controls woow-entity-cover flex flex-col gap-6', className)}>
      {/* Section 1: State Header with visual indicator */}
      <div className="flex items-center justify-between woow-animate-slide-up">
        <div className="flex flex-col gap-1.5">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {cover.friendlyName}
          </span>
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium font-body w-fit',
            'transition-all duration-300',
            (cover.isOpening || cover.isClosing)
              ? 'bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700'
              : cover.isOpen
                ? 'bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700'
                : 'bg-white/60 text-[var(--color-text-secondary)]'
          )}>
            {(cover.isOpening || cover.isClosing) && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            )}
            {stateDisplay}
            {displayPosition !== undefined && (
              <span className="woow-value-badge ml-1 py-0.5 px-2 text-xs" style={{
                background: 'rgba(99, 102, 241, 0.1)',
                color: '#4F46E5'
              }}>
                {displayPosition}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Position Visual + Slider */}
      {cover.hasPositionControl && displayPosition !== undefined && (
        <div className="space-y-4 woow-animate-scale-in woow-delay-1">
          {/* Visual Cover Position Indicator */}
          <div className="woow-cover-position">
            <div
              className="shade"
              style={{ height: `${100 - displayPosition}%` }}
            />
            <div
              className="handle"
              style={{ bottom: `${displayPosition}%`, transform: 'translate(-50%, 50%)' }}
            />
          </div>

          {/* Position Slider */}
          <div className="space-y-2">
            <div className="flex justify-between woow-label px-1">
              <span>Closed</span>
              <span>Open</span>
            </div>
            <WoowControlSlider
              value={displayPosition}
              min={0}
              max={100}
              step={1}
              disabled={cover.isUnavailable}
              mode="start"
              tooltipMode="interaction"
              formatTooltip={(val) => `${Math.round(val)}%`}
              label="Cover Position"
              onSliderMoved={handlePositionSliderMoved}
              onValueChanged={handlePositionSliderChanged}
              sliderColor="#6366F1"
              className="w-full"
            />
          </div>
        </div>
      )}

      {/* Section 3: Open/Stop/Close Buttons - Enhanced styling */}
      {cover.hasBasicControl && (
        <div className="flex items-center justify-center gap-3 woow-animate-slide-up woow-delay-2">
          {/* Open Button */}
          {cover.supportsOpen && (
            <button
              type="button"
              onClick={() => cover.open()}
              disabled={cover.isUnavailable || cover.isOpen}
              aria-label={`Open ${cover.friendlyName}`}
              className={cn(
                'woow-mode-btn',
                cover.isOpen && 'active woow-gradient-indigo',
                (cover.isUnavailable || cover.isOpen) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <OpenIcon />
              Open
            </button>
          )}

          {/* Stop Button */}
          {cover.supportsStop && (
            <button
              type="button"
              onClick={() => cover.stop()}
              disabled={cover.isUnavailable || (cover.isOpen && !cover.isOpening) || (cover.isClosed && !cover.isClosing)}
              aria-label={`Stop ${cover.friendlyName}`}
              className={cn(
                'woow-mode-btn',
                (cover.isOpening || cover.isClosing) && 'active woow-gradient-amber',
                cover.isUnavailable && 'opacity-50 cursor-not-allowed'
              )}
            >
              <StopIcon />
              Stop
            </button>
          )}

          {/* Close Button */}
          {cover.supportsClose && (
            <button
              type="button"
              onClick={() => cover.close()}
              disabled={cover.isUnavailable || cover.isClosed}
              aria-label={`Close ${cover.friendlyName}`}
              className={cn(
                'woow-mode-btn',
                cover.isClosed && 'active woow-gradient-indigo',
                (cover.isUnavailable || cover.isClosed) && 'opacity-50 cursor-not-allowed'
              )}
            >
              <CloseIcon />
              Close
            </button>
          )}
        </div>
      )}

      {/* Section 4: Tilt Controls - Enhanced with divider */}
      {cover.hasTiltControl && (
        <div className="space-y-4 woow-animate-slide-up woow-delay-3">
          <div className="woow-entity-divider" />
          <p className="woow-label px-1">Tilt Position</p>

          {/* Tilt Slider (if supported) */}
          {cover.supportsSetTiltPosition && displayTilt !== undefined && (
            <div className="space-y-2">
              <div className="flex justify-between woow-label px-1">
                <span>Closed</span>
                <span>Open</span>
              </div>
              <WoowControlSlider
                value={displayTilt}
                min={0}
                max={100}
                step={1}
                disabled={cover.isUnavailable}
                mode="start"
                tooltipMode="interaction"
                formatTooltip={(val) => `${Math.round(val)}%`}
                label="Tilt Position"
                onSliderMoved={handleTiltSliderMoved}
                onValueChanged={handleTiltSliderChanged}
                sliderColor="#6366F1"
                className="w-full"
              />
            </div>
          )}

          {/* Tilt Open/Close Buttons (if no slider but has basic tilt) */}
          {!cover.supportsSetTiltPosition && (cover.supportsOpenTilt || cover.supportsCloseTilt) && (
            <div className="flex items-center justify-center gap-3">
              {cover.supportsOpenTilt && (
                <button
                  type="button"
                  onClick={() => cover.openTilt()}
                  disabled={cover.isUnavailable}
                  aria-label={`Open tilt for ${cover.friendlyName}`}
                  className={cn(
                    'woow-mode-btn',
                    cover.isUnavailable && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <TiltOpenIcon />
                  Tilt Open
                </button>
              )}
              {cover.supportsCloseTilt && (
                <button
                  type="button"
                  onClick={() => cover.closeTilt()}
                  disabled={cover.isUnavailable}
                  aria-label={`Close tilt for ${cover.friendlyName}`}
                  className={cn(
                    'woow-mode-btn',
                    cover.isUnavailable && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <TiltCloseIcon />
                  Tilt Close
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WoowCoverEntityControls;

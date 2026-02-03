'use client';

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { loadCredentials } from '@/lib/ha';
import { useCameraControl } from '../hooks/useCameraControl';

/**
 * WoowCameraEntityControls - HA Core compatible camera controls
 *
 * This component matches the structure of HA Core's more-info-camera:
 * 1. Camera feed (snapshot or stream)
 * 2. State indicator
 * 3. Motion detection toggle
 * 4. On/Off toggle (if supported)
 */

// SVG Icons for camera controls
const CameraIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z" />
  </svg>
);

const RecordingIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" />
  </svg>
);

const MotionIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z" />
  </svg>
);

const PowerIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

const RefreshIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z" />
  </svg>
);

const FullscreenIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z" />
  </svg>
);

const NoSignalIcon = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M8.47,8.47L15.53,15.53M8.47,15.53L15.53,8.47" />
  </svg>
);

export interface WoowCameraEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowCameraEntityControls({
  entity,
  className,
}: WoowCameraEntityControlsProps) {
  const { callService } = useHomeAssistant();

  // Get hassUrl from credentials stored in localStorage
  const hassUrl = useMemo(() => {
    const credentials = loadCredentials();
    return credentials?.url ?? '';
  }, []);

  const camera = useCameraControl({ entity, hassUrl, callService });
  const [imageError, setImageError] = useState(false);
  const [imageKey, setImageKey] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Refresh snapshot
  const handleRefresh = useCallback(() => {
    forwardHaptic();
    setImageError(false);
    setImageKey((prev) => prev + 1);
  }, [forwardHaptic]);

  // Auto-refresh snapshot every 10 seconds when visible
  useEffect(() => {
    if (camera.isUnavailable || imageError) return;

    const interval = setInterval(() => {
      setImageKey((prev) => prev + 1);
    }, 10000);

    return () => clearInterval(interval);
  }, [camera.isUnavailable, imageError]);

  // Get status info
  const getStatusInfo = () => {
    if (camera.isUnavailable) {
      return {
        text: 'Unavailable',
        color: 'text-[var(--color-text-tertiary)]',
        bgColor: 'bg-white/10',
      };
    }
    if (camera.isRecording) {
      return {
        text: 'Recording',
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        animate: true,
      };
    }
    if (camera.isStreaming) {
      return {
        text: 'Streaming',
        color: 'text-[var(--color-woow-blue)]',
        bgColor: 'bg-[rgba(97,131,252,0.1)]',
      };
    }
    return {
      text: 'Idle',
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    };
  };

  const statusInfo = getStatusInfo();

  // Generate snapshot URL with cache-busting
  const snapshotUrl = camera.entityPicture
    ? `${hassUrl}${camera.entityPicture}&_=${imageKey}`
    : camera.snapshotUrl ? `${camera.snapshotUrl}&_=${imageKey}` : '';

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {camera.friendlyName}
          </span>
          {(camera.brand || camera.modelName) && (
            <span className="text-xs text-[var(--color-text-tertiary)] font-body">
              {[camera.brand, camera.modelName].filter(Boolean).join(' ')}
            </span>
          )}
        </div>

        {/* Status badge */}
        <div className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-full',
          statusInfo.bgColor
        )}>
          {camera.isRecording && (
            <span className={cn('animate-pulse', statusInfo.color)}>
              <RecordingIcon />
            </span>
          )}
          <span className={cn('text-sm font-medium font-body', statusInfo.color)}>
            {statusInfo.text}
          </span>
        </div>
      </div>

      {/* Section 2: Camera Feed */}
      <div className={cn(
        'relative aspect-video rounded-[20px] overflow-hidden',
        'bg-black/90 border border-transparent',
        'woow-animate-fade-in'
      )}>
        {camera.isUnavailable || imageError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[var(--color-text-tertiary)]">
            <NoSignalIcon />
            <span className="text-sm font-body">
              {camera.isUnavailable ? 'Camera unavailable' : 'Failed to load feed'}
            </span>
            {imageError && (
              <button
                type="button"
                onClick={handleRefresh}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full',
                  'bg-white/10 text-white/80',
                  'font-body text-sm',
                  'hover:bg-white/20 transition-colors'
                )}
              >
                <RefreshIcon />
                Retry
              </button>
            )}
          </div>
        ) : (
          <>
            <img
              ref={imgRef}
              key={imageKey}
              src={snapshotUrl}
              alt={camera.friendlyName}
              className="w-full h-full object-contain"
              onError={() => setImageError(true)}
            />
            {/* Overlay controls */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {camera.isRecording && (
                    <span className="flex items-center gap-1 text-red-500 text-xs font-body">
                      <span className="animate-pulse">
                        <RecordingIcon />
                      </span>
                      REC
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                    title="Refresh"
                  >
                    <RefreshIcon />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Section 3: Motion Detection Toggle */}
      {camera.motionDetection !== undefined && (
        <div className={cn(
          'flex items-center justify-between p-4 rounded-[20px]',
          'bg-white/70 backdrop-blur-sm border border-transparent',
          'woow-animate-fade-in'
        )}>
          <div className="flex items-center gap-3">
            <span className={cn(
              camera.motionDetection ? 'text-[var(--color-woow-blue)]' : 'text-[var(--color-text-secondary)]'
            )}>
              <MotionIcon />
            </span>
            <span className="text-sm font-medium text-[var(--color-text-secondary)] font-body">
              Motion Detection
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={camera.motionDetection}
            onClick={() => {
              forwardHaptic();
              camera.toggleMotionDetection();
            }}
            disabled={camera.isUnavailable}
            className={cn(
              'relative w-12 h-7 rounded-full transition-colors duration-200',
              camera.motionDetection
                ? 'bg-[var(--color-woow-blue)]'
                : 'bg-white/40',
              camera.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            <span
              className={cn(
                'absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md',
                'transition-transform duration-200',
                camera.motionDetection && 'translate-x-5'
              )}
            />
          </button>
        </div>
      )}

      {/* Section 4: Power Toggle */}
      {camera.supportsOnOff && (
        <div className="flex justify-center pt-4 border-t border-white/20">
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              camera.isIdle ? camera.turnOn() : camera.turnOff();
            }}
            disabled={camera.isUnavailable}
            className={cn(
              'flex items-center gap-2 px-6 py-2.5 rounded-full',
              'font-display font-semibold text-sm',
              'transition-all duration-200',
              'active:scale-95',
              !camera.isUnavailable
                ? [
                    'bg-[var(--color-woow-blue)] text-white',
                    'shadow-[0_4px_14px_rgba(97,131,252,0.3)]',
                  ]
                : [
                    'bg-white/60 backdrop-blur-sm',
                    'text-[var(--color-text-secondary)]',
                    'border border-transparent',
                    'hover:bg-white/80',
                  ],
              camera.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            <PowerIcon />
            {camera.isUnavailable ? 'Turn On' : 'Turn Off'}
          </button>
        </div>
      )}
    </div>
  );
}

export default WoowCameraEntityControls;

'use client';

import React, { useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useVacuumControl } from '../hooks/useVacuumControl';

/**
 * WoowVacuumEntityControls - HA Core compatible vacuum controls
 *
 * This component matches the structure of HA Core's more-info-vacuum:
 * 1. State header with battery level
 * 2. Status display
 * 3. Main action buttons (Start, Pause, Stop, Return Home)
 * 4. Secondary actions (Locate, Spot Clean)
 * 5. Fan speed selector
 */

// SVG Icons for vacuum controls
const VacuumIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8Z" />
  </svg>
);

const PlayIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8,5.14V19.14L19,12.14L8,5.14Z" />
  </svg>
);

const PauseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14,19H18V5H14M6,19H10V5H6V19Z" />
  </svg>
);

const StopIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18,18H6V6H18V18Z" />
  </svg>
);

const HomeIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z" />
  </svg>
);

const LocateIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z" />
  </svg>
);

const SpotCleanIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9Z" />
  </svg>
);

const FanIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z" />
  </svg>
);

const BatteryIcon = ({ level }: { level: number }) => {
  // Determine battery icon based on level
  if (level <= 10) {
    return (
      <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16,20H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
      </svg>
    );
  }
  if (level <= 30) {
    return (
      <svg className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16,17H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
      </svg>
    );
  }
  if (level <= 60) {
    return (
      <svg className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16,14H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16,20H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
    </svg>
  );
};

export interface WoowVacuumEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowVacuumEntityControls({
  entity,
  className,
}: WoowVacuumEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const vacuum = useVacuumControl({ entity, callService });

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Get status display info
  const getStatusInfo = () => {
    if (vacuum.isCleaning) {
      return { text: 'Cleaning', color: 'text-[var(--color-woow-blue)]', bgColor: 'bg-[rgba(97,131,252,0.1)]' };
    }
    if (vacuum.isPaused) {
      return { text: 'Paused', color: 'text-amber-500', bgColor: 'bg-amber-500/10' };
    }
    if (vacuum.isReturning) {
      return { text: 'Returning to dock', color: 'text-[var(--color-woow-blue)]', bgColor: 'bg-[rgba(97,131,252,0.1)]' };
    }
    if (vacuum.isDocked) {
      return { text: 'Docked', color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' };
    }
    if (vacuum.isError) {
      return { text: 'Error', color: 'text-red-500', bgColor: 'bg-red-500/10' };
    }
    if (vacuum.isIdle) {
      return { text: 'Idle', color: 'text-[var(--color-text-secondary)]', bgColor: 'bg-white/10' };
    }
    return { text: vacuum.state.charAt(0).toUpperCase() + vacuum.state.slice(1).replace(/_/g, ' '), color: 'text-[var(--color-text-secondary)]', bgColor: 'bg-white/10' };
  };

  const statusInfo = getStatusInfo();
  const isActive = vacuum.isCleaning || vacuum.isReturning;

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header with Battery */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {vacuum.friendlyName}
          </span>
          {vacuum.status && (
            <span className="text-sm text-[var(--color-text-secondary)] font-body">
              {vacuum.status}
            </span>
          )}
        </div>

        {/* Battery indicator */}
        {vacuum.batteryLevel !== undefined && (
          <div className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-full',
            'bg-white/70 backdrop-blur-sm border border-transparent'
          )}>
            <BatteryIcon level={vacuum.batteryLevel} />
            <span className={cn(
              'text-sm font-medium font-body',
              vacuum.batteryLevel <= 20 ? 'text-red-500' :
              vacuum.batteryLevel <= 50 ? 'text-amber-500' : 'text-emerald-500'
            )}>
              {vacuum.batteryLevel}%
            </span>
          </div>
        )}
      </div>

      {/* Section 2: Status Display */}
      <div className={cn(
        'flex items-center justify-center gap-3 py-6 rounded-[20px]',
        statusInfo.bgColor,
        'border border-transparent woow-animate-fade-in'
      )}>
        <span className={cn(statusInfo.color, isActive && 'animate-pulse')}>
          <VacuumIcon />
        </span>
        <span className={cn('text-2xl font-semibold font-display', statusInfo.color)}>
          {statusInfo.text}
        </span>
      </div>

      {/* Section 3: Main Action Buttons */}
      <div className="grid grid-cols-4 gap-3 woow-animate-fade-in">
        {/* Start */}
        {vacuum.supportsStart && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              vacuum.start();
            }}
            disabled={vacuum.isUnavailable || vacuum.isCleaning}
            className={cn(
              'flex flex-col items-center justify-center gap-2 py-4 rounded-[20px]',
              'font-display font-semibold text-xs',
              'transition-all duration-200',
              'active:scale-[0.95]',
              vacuum.isCleaning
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
              vacuum.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            <PlayIcon />
            Start
          </button>
        )}

        {/* Pause */}
        {vacuum.supportsPause && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              vacuum.pause();
            }}
            disabled={vacuum.isUnavailable || (!vacuum.isCleaning && !vacuum.isPaused)}
            className={cn(
              'flex flex-col items-center justify-center gap-2 py-4 rounded-[20px]',
              'font-display font-semibold text-xs',
              'transition-all duration-200',
              'active:scale-[0.95]',
              vacuum.isPaused
                ? [
                    'bg-amber-500 text-white',
                    'shadow-[0_4px_14px_rgba(245,158,11,0.3)]',
                  ]
                : [
                    'bg-white/70 backdrop-blur-sm',
                    'text-[var(--color-text-primary)]',
                    'border border-transparent',
                    'hover:bg-white/90',
                  ],
              (vacuum.isUnavailable || (!vacuum.isCleaning && !vacuum.isPaused)) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <PauseIcon />
            Pause
          </button>
        )}

        {/* Stop */}
        {vacuum.supportsStop && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              vacuum.stop();
            }}
            disabled={vacuum.isUnavailable || vacuum.isDocked}
            className={cn(
              'flex flex-col items-center justify-center gap-2 py-4 rounded-[20px]',
              'font-display font-semibold text-xs',
              'transition-all duration-200',
              'active:scale-[0.95]',
              'bg-white/70 backdrop-blur-sm',
              'text-[var(--color-text-primary)]',
              'border border-transparent',
              'hover:bg-white/90',
              (vacuum.isUnavailable || vacuum.isDocked) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <StopIcon />
            Stop
          </button>
        )}

        {/* Return Home */}
        {vacuum.supportsReturnHome && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              vacuum.returnToBase();
            }}
            disabled={vacuum.isUnavailable || vacuum.isDocked || vacuum.isReturning}
            className={cn(
              'flex flex-col items-center justify-center gap-2 py-4 rounded-[20px]',
              'font-display font-semibold text-xs',
              'transition-all duration-200',
              'active:scale-[0.95]',
              vacuum.isReturning
                ? [
                    'bg-[var(--color-woow-blue)] text-white',
                    'shadow-[0_4px_14px_rgba(97,131,252,0.3)]',
                  ]
                : vacuum.isDocked
                ? [
                    'bg-emerald-500 text-white',
                    'shadow-[0_4px_14px_rgba(16,185,129,0.3)]',
                  ]
                : [
                    'bg-white/70 backdrop-blur-sm',
                    'text-[var(--color-text-primary)]',
                    'border border-transparent',
                    'hover:bg-white/90',
                  ],
              (vacuum.isUnavailable || vacuum.isDocked || vacuum.isReturning) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <HomeIcon />
            Dock
          </button>
        )}
      </div>

      {/* Section 4: Secondary Actions */}
      {(vacuum.supportsLocate || vacuum.supportsCleanSpot) && (
        <div className="flex gap-3 woow-animate-fade-in">
          {vacuum.supportsLocate && (
            <button
              type="button"
              onClick={() => {
                forwardHaptic();
                vacuum.locate();
              }}
              disabled={vacuum.isUnavailable}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-[20px]',
                'bg-white/70 backdrop-blur-sm',
                'border border-transparent',
                'text-[var(--color-text-primary)]',
                'font-display font-semibold text-sm',
                'transition-all duration-200',
                'hover:bg-white/90 active:scale-[0.98]',
                vacuum.isUnavailable && 'opacity-50 cursor-not-allowed'
              )}
            >
              <LocateIcon />
              Locate
            </button>
          )}

          {vacuum.supportsCleanSpot && (
            <button
              type="button"
              onClick={() => {
                forwardHaptic();
                vacuum.cleanSpot();
              }}
              disabled={vacuum.isUnavailable}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-[20px]',
                'bg-white/70 backdrop-blur-sm',
                'border border-transparent',
                'text-[var(--color-text-primary)]',
                'font-display font-semibold text-sm',
                'transition-all duration-200',
                'hover:bg-white/90 active:scale-[0.98]',
                vacuum.isUnavailable && 'opacity-50 cursor-not-allowed'
              )}
            >
              <SpotCleanIcon />
              Spot Clean
            </button>
          )}
        </div>
      )}

      {/* Section 5: Fan Speed Selector */}
      {vacuum.supportsFanSpeed && vacuum.fanSpeedList.length > 0 && (
        <div className="space-y-3 woow-animate-fade-in">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] font-body">
            <FanIcon />
            <span>Fan Speed</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {vacuum.fanSpeedList.map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => {
                  forwardHaptic();
                  vacuum.setFanSpeed(speed);
                }}
                disabled={vacuum.isUnavailable}
                className={cn(
                  'px-4 py-2 rounded-full',
                  'font-display font-medium text-sm',
                  'transition-all duration-200',
                  'active:scale-[0.95]',
                  vacuum.fanSpeed === speed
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
                  vacuum.isUnavailable && 'opacity-50 cursor-not-allowed'
                )}
              >
                {speed.charAt(0).toUpperCase() + speed.slice(1).replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default WoowVacuumEntityControls;

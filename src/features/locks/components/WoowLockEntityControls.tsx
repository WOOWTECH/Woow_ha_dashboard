'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useLockControl } from '../hooks/useLockControl';

/**
 * WoowLockEntityControls - HA Core compatible lock controls
 *
 * This component matches the structure of HA Core's more-info-lock:
 * 1. State header (name + status)
 * 2. Large status indicator
 * 3. Lock/Unlock buttons
 * 4. Open button (if supported, for door strikes)
 * 5. Code input (if required)
 */

// SVG Icons for lock controls
const LockedIcon = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z" />
  </svg>
);

const UnlockedIcon = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1C13.61,1 15.07,1.66 16.17,2.76L14.76,4.17C14.12,3.47 13.12,3 12,3A3,3 0 0,0 9,6V8H18Z" />
  </svg>
);

const JammedIcon = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,1A5,5 0 0,0 7,6V8H6A2,2 0 0,0 4,10V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V10A2,2 0 0,0 18,8H17V6A5,5 0 0,0 12,1M12,3A3,3 0 0,1 15,6V8H9V6A3,3 0 0,1 12,3M11,11H13V14H16V16H13V19H11V16H8V14H11V11Z" />
  </svg>
);

const DoorOpenIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3C10.89,3 10,3.89 10,5V7H6A2,2 0 0,0 4,9V19A2,2 0 0,0 6,21H18A2,2 0 0,0 20,19V9A2,2 0 0,0 18,7H14V5C14,3.89 13.11,3 12,3M12,5V7H14V9H6V19H18V9H16V7H18A2,2 0 0,1 20,9V19A2,2 0 0,1 18,21H6A2,2 0 0,1 4,19V9A2,2 0 0,1 6,7H10V5A2,2 0 0,1 12,3M15,13V15H9V13H15Z" />
  </svg>
);

const LockButtonIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z" />
  </svg>
);

const UnlockButtonIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1C13.61,1 15.07,1.66 16.17,2.76L14.76,4.17C14.12,3.47 13.12,3 12,3A3,3 0 0,0 9,6V8H18Z" />
  </svg>
);

export interface WoowLockEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowLockEntityControls({
  entity,
  className,
}: WoowLockEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const lock = useLockControl({ entity, callService });
  const [code, setCode] = useState('');

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Handle lock action with code if needed
  const handleLock = useCallback(async () => {
    forwardHaptic();
    await lock.lock(code || undefined);
    setCode('');
  }, [lock, code, forwardHaptic]);

  // Handle unlock action with code if needed
  const handleUnlock = useCallback(async () => {
    forwardHaptic();
    await lock.unlock(code || undefined);
    setCode('');
  }, [lock, code, forwardHaptic]);

  // Handle open action with code if needed
  const handleOpen = useCallback(async () => {
    forwardHaptic();
    await lock.open(code || undefined);
    setCode('');
  }, [lock, code, forwardHaptic]);

  // Get status display info
  const getStatusInfo = () => {
    if (lock.isLocked) {
      return {
        icon: <LockedIcon />,
        text: 'Locked',
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/30',
      };
    }
    if (lock.isUnlocked || lock.isOpen) {
      return {
        icon: <UnlockedIcon />,
        text: lock.isOpen ? 'Open' : 'Unlocked',
        color: 'text-amber-500',
        bgColor: 'bg-amber-500/10',
        borderColor: 'border-amber-500/30',
      };
    }
    if (lock.isJammed) {
      return {
        icon: <JammedIcon />,
        text: 'Jammed',
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
      };
    }
    if (lock.isLocking || lock.isUnlocking || lock.isOpening) {
      return {
        icon: <UnlockedIcon />,
        text: lock.isLocking ? 'Locking...' : lock.isUnlocking ? 'Unlocking...' : 'Opening...',
        color: 'text-[var(--color-woow-blue)]',
        bgColor: 'bg-[rgba(97,131,252,0.1)]',
        borderColor: 'border-[rgba(97,131,252,0.3)]',
      };
    }
    return {
      icon: <LockedIcon />,
      text: lock.state.charAt(0).toUpperCase() + lock.state.slice(1).replace(/_/g, ' '),
      color: 'text-[var(--color-text-secondary)]',
      bgColor: 'bg-white/10',
      borderColor: 'border-white/20',
    };
  };

  const status = getStatusInfo();
  const isTransitioning = lock.isLocking || lock.isUnlocking || lock.isOpening;
  const requiresCode = !!lock.codeFormat;

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header */}
      <div className="flex flex-col gap-1">
        <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
          {lock.friendlyName}
        </span>
        {lock.changedBy && (
          <span className="text-xs text-[var(--color-text-tertiary)] font-body">
            Last changed by: {lock.changedBy}
          </span>
        )}
      </div>

      {/* Section 2: Large Status Indicator */}
      <div className="flex flex-col items-center py-6 woow-animate-fade-in">
        <div
          className={cn(
            'p-6 rounded-full mb-4 border-2 transition-all duration-300',
            status.bgColor,
            status.borderColor,
            status.color,
            isTransitioning && 'animate-pulse'
          )}
        >
          {status.icon}
        </div>
        <p className={cn(
          'text-2xl font-semibold font-display',
          status.color
        )}>
          {status.text}
        </p>
        {lock.isJammed && (
          <p className="text-sm text-red-500 mt-2 font-body">
            Lock mechanism jammed - manual intervention may be required
          </p>
        )}
      </div>

      {/* Section 3: Code Input (if required) */}
      {requiresCode && (
        <div className="space-y-2 woow-animate-fade-in">
          <label className="text-sm font-medium text-[var(--color-text-secondary)] font-body">
            Enter Code
          </label>
          <input
            type={lock.codeFormat === '^\\d+$' ? 'tel' : 'text'}
            inputMode={lock.codeFormat === '^\\d+$' ? 'numeric' : 'text'}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter code"
            className={cn(
              'w-full px-4 py-3 rounded-[20px]',
              'bg-white/70 backdrop-blur-sm',
              'border border-transparent',
              'text-[var(--color-text-primary)] text-center text-lg tracking-widest',
              'font-body',
              'focus:outline-none focus:ring-[3px] focus:ring-[rgba(97,131,252,0.4)]',
              'transition-shadow duration-200',
              'placeholder:text-[var(--color-text-tertiary)] placeholder:tracking-normal'
            )}
          />
        </div>
      )}

      {/* Section 4: Lock/Unlock Buttons */}
      <div className="flex gap-3 woow-animate-fade-in">
        <button
          type="button"
          onClick={handleLock}
          disabled={lock.isUnavailable || lock.isLocked || isTransitioning}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-4 rounded-[20px]',
            'font-display font-semibold',
            'transition-all duration-300',
            'active:scale-[0.97]',
            lock.isLocked
              ? [
                  'bg-emerald-500 text-white',
                  'shadow-[0_4px_20px_rgba(16,185,129,0.4)]',
                ]
              : [
                  'bg-white/70 backdrop-blur-sm',
                  'text-[var(--color-text-primary)]',
                  'border border-transparent',
                  'hover:bg-white/90 hover:border-emerald-500/30',
                ],
            (lock.isUnavailable || isTransitioning) && 'opacity-50 cursor-not-allowed'
          )}
        >
          <LockButtonIcon />
          Lock
        </button>
        <button
          type="button"
          onClick={handleUnlock}
          disabled={lock.isUnavailable || lock.isUnlocked || lock.isOpen || isTransitioning}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-4 rounded-[20px]',
            'font-display font-semibold',
            'transition-all duration-300',
            'active:scale-[0.97]',
            lock.isUnlocked || lock.isOpen
              ? [
                  'bg-amber-500 text-white',
                  'shadow-[0_4px_20px_rgba(245,158,11,0.4)]',
                ]
              : [
                  'bg-white/70 backdrop-blur-sm',
                  'text-[var(--color-text-primary)]',
                  'border border-transparent',
                  'hover:bg-white/90 hover:border-amber-500/30',
                ],
            (lock.isUnavailable || isTransitioning) && 'opacity-50 cursor-not-allowed'
          )}
        >
          <UnlockButtonIcon />
          Unlock
        </button>
      </div>

      {/* Section 5: Open Button (for door strikes) */}
      {lock.supportsOpen && (
        <button
          type="button"
          onClick={handleOpen}
          disabled={lock.isUnavailable || isTransitioning}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-3 rounded-[20px]',
            'bg-white/70 backdrop-blur-sm',
            'border border-transparent',
            'text-[var(--color-text-primary)]',
            'font-display font-semibold text-sm',
            'transition-all duration-200',
            'hover:bg-white/90 active:scale-[0.98]',
            (lock.isUnavailable || isTransitioning) && 'opacity-50 cursor-not-allowed'
          )}
        >
          <DoorOpenIcon />
          Open Door
        </button>
      )}
    </div>
  );
}

export default WoowLockEntityControls;

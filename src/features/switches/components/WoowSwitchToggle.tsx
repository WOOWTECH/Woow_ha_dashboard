'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

/**
 * WoowSwitchToggle - HA Core compatible toggle control
 *
 * Replicates ha-state-control-toggle behavior:
 * - Large circular toggle button
 * - On/Off state with visual feedback
 * - Haptic feedback on interaction
 * - Loading state during service calls
 * - Disabled/unavailable state handling
 */

// Haptic feedback helper
function forwardHaptic(hapticType: 'light' | 'medium' | 'success') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    switch (hapticType) {
      case 'light':
        navigator.vibrate(10);
        break;
      case 'medium':
        navigator.vibrate(20);
        break;
      case 'success':
        navigator.vibrate([10, 50, 10]);
        break;
    }
  }
}

// SVG Icons matching HA Core MDI icons
const PowerIcon = ({ className }: { className?: string }) => (
  <svg className={cn('w-8 h-8', className)} viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

const PowerOffIcon = ({ className }: { className?: string }) => (
  <svg className={cn('w-8 h-8', className)} viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

export interface WoowSwitchToggleProps {
  /** Current on/off state */
  isOn: boolean;
  /** Disable interactions */
  disabled?: boolean;
  /** Show loading spinner */
  loading?: boolean;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Toggle handler */
  onToggle?: () => void | Promise<void>;
  /** Additional CSS classes */
  className?: string;
}

export function WoowSwitchToggle({
  isOn,
  disabled = false,
  loading = false,
  size = 'lg',
  onToggle,
  className,
}: WoowSwitchToggleProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);

  const isLoading = loading || internalLoading;
  const isDisabled = disabled || isLoading;

  const handleClick = useCallback(async () => {
    if (isDisabled) return;

    forwardHaptic('medium');
    setIsPressed(true);

    try {
      setInternalLoading(true);
      await onToggle?.();
      forwardHaptic('success');
    } finally {
      // Small delay for visual feedback
      setTimeout(() => {
        setInternalLoading(false);
        setIsPressed(false);
      }, 150);
    }
  }, [isDisabled, onToggle]);

  // Size classes
  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-20 h-20',
    lg: 'w-24 h-24',
  };

  const iconSizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
    lg: 'w-8 h-8',
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={isOn ? 'Turn off' : 'Turn on'}
      disabled={isDisabled}
      onClick={handleClick}
      className={cn(
        // Base styling
        'relative flex items-center justify-center',
        'rounded-full',
        'transition-all duration-300 ease-out',
        'focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(97,131,252,0.4)]',
        // Size
        sizeClasses[size],
        // On state - Woowtech blue glow
        isOn && !isDisabled && [
          'bg-[var(--color-woow-blue)]',
          'text-white',
          'shadow-[0_0_30px_rgba(97,131,252,0.5)]',
          'scale-105',
        ],
        // Off state - glass morphism
        !isOn && !isDisabled && [
          'bg-white/70 backdrop-blur-md',
          'text-[var(--color-text-secondary)]',
          'border border-transparent',
          'shadow-[0_8px_30px_rgb(0,0,0,0.04)]',
          'hover:bg-white/90',
          'hover:text-[var(--color-text-primary)]',
          'hover:scale-102',
        ],
        // Pressed state
        isPressed && 'scale-95',
        // Disabled state
        isDisabled && [
          'opacity-50',
          'cursor-not-allowed',
          'grayscale',
        ],
        // Loading animation
        isLoading && 'animate-pulse',
        className
      )}
    >
      {/* Icon */}
      {isLoading ? (
        // Loading spinner
        <svg
          className={cn('animate-spin', iconSizeClasses[size])}
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : isOn ? (
        <PowerIcon className={iconSizeClasses[size]} />
      ) : (
        <PowerOffIcon className={cn(iconSizeClasses[size], 'opacity-70')} />
      )}

      {/* Ripple effect on press */}
      {isPressed && !isDisabled && (
        <span
          className={cn(
            'absolute inset-0 rounded-full',
            'bg-white/30',
            'animate-ping',
            'pointer-events-none'
          )}
          style={{ animationDuration: '300ms', animationIterationCount: 1 }}
        />
      )}
    </button>
  );
}

export default WoowSwitchToggle;

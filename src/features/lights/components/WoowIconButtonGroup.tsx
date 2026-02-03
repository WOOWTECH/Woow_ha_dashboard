'use client';

import React, { createContext, useContext, forwardRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * WoowIconButtonGroup - HA Core compatible icon button group
 *
 * Replicates ha-icon-button-group behavior:
 * - Horizontal row of icon buttons with separators
 * - Selected state highlighting
 * - Disabled state handling
 * - Matches HA Core layout with Woowtech glass styling
 */

// Haptic feedback helper
function forwardHaptic(hapticType: 'light' | 'selection') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(hapticType === 'light' ? 10 : 15);
  }
}

// Context for disabled state
const ButtonGroupContext = createContext<{ disabled?: boolean }>({});

export interface WoowIconButtonGroupProps {
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function WoowIconButtonGroup({
  children,
  disabled = false,
  className,
}: WoowIconButtonGroupProps) {
  return (
    <ButtonGroupContext.Provider value={{ disabled }}>
      <div
        role="group"
        className={cn(
          // Woowtech glass container
          'inline-flex items-center gap-1',
          'h-12 px-1.5',
          'rounded-[20px]',
          'bg-white/60 backdrop-blur-md',
          'border border-transparent',
          'shadow-[0_4px_20px_rgb(0,0,0,0.04)]',
          disabled && 'opacity-50',
          className
        )}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
}

export interface WoowIconButtonProps {
  /** Icon element to render */
  icon: React.ReactNode;
  /** Accessibility label */
  label: string;
  /** Selected/active state */
  selected?: boolean;
  /** Only show border for selection (for color wheel buttons) */
  borderOnly?: boolean;
  /** Disable button */
  disabled?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Additional CSS classes */
  className?: string;
}

export const WoowIconButton = forwardRef<HTMLButtonElement, WoowIconButtonProps>(
  (
    {
      icon,
      label,
      selected = false,
      borderOnly = false,
      disabled: propDisabled,
      onClick,
      className,
    },
    ref
  ) => {
    const { disabled: groupDisabled } = useContext(ButtonGroupContext);
    const disabled = propDisabled ?? groupDisabled ?? false;

    const handleClick = () => {
      if (disabled) return;
      forwardHaptic('selection');
      onClick?.();
    };

    return (
      <button
        ref={ref}
        type="button"
        role="button"
        aria-label={label}
        aria-pressed={selected}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          // Base button styling
          'relative flex items-center justify-center',
          'w-10 h-10',
          'rounded-[14px]',
          'transition-all duration-200',
          // Woowtech press effect
          'active:scale-[0.95]',
          // Disabled state
          disabled && 'opacity-50 cursor-not-allowed',
          !disabled && 'cursor-pointer',
          // Selected state - Woowtech blue accent
          selected && !borderOnly && [
            'bg-[var(--color-woow-blue)]',
            'text-white',
            'shadow-[0_4px_14px_rgba(97,131,252,0.4)]',
          ],
          // Border-only selected (for color wheels)
          selected && borderOnly && [
            'ring-2 ring-[var(--color-woow-blue)]',
            'ring-offset-2 ring-offset-white/60',
          ],
          // Unselected state
          !selected && [
            'text-[var(--color-text-secondary)]',
            'hover:bg-white/70',
            'hover:text-[var(--color-text-primary)]',
          ],
          className
        )}
      >
        {/* Icon container */}
        <span className="flex items-center justify-center">
          {icon}
        </span>
      </button>
    );
  }
);

WoowIconButton.displayName = 'WoowIconButton';

export interface WoowIconButtonSeparatorProps {
  className?: string;
}

export function WoowIconButtonSeparator({ className }: WoowIconButtonSeparatorProps) {
  return (
    <div
      role="separator"
      className={cn(
        'w-px h-6',
        'bg-[var(--color-text-secondary)]/20',
        className
      )}
    />
  );
}

// Export all components
export default WoowIconButtonGroup;

'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface IconButtonProps {
  icon: React.ReactNode;
  label?: string;
  selected?: boolean;
  disabled?: boolean;
  borderOnly?: boolean;
  onClick?: () => void;
  className?: string;
}

export function IconButton({
  icon,
  label,
  selected = false,
  disabled = false,
  borderOnly = false,
  onClick,
  className,
}: IconButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'relative flex items-center justify-center',
        'w-11 h-11 rounded-full',
        'transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(97,131,252,0.4)]',
        disabled && 'opacity-50 cursor-not-allowed',
        !disabled && 'cursor-pointer',
        !disabled && !selected && 'hover:bg-white/60 active:scale-95',
        selected && !borderOnly && 'bg-[var(--color-woow-blue)] text-white',
        selected && borderOnly && 'ring-2 ring-[var(--color-woow-blue)] ring-inset',
        !selected && 'text-[var(--color-text-secondary)]',
        className
      )}
    >
      {icon}
    </button>
  );
}

export interface IconButtonGroupProps {
  children: React.ReactNode;
  className?: string;
}

export function IconButtonGroup({ children, className }: IconButtonGroupProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1',
        'px-2 py-1.5',
        'rounded-[24px]',
        'bg-white/70 backdrop-blur-sm',
        'border border-transparent',
        'shadow-[0_4px_20px_rgba(0,0,0,0.04)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export interface IconButtonSeparatorProps {
  className?: string;
}

export function IconButtonSeparator({ className }: IconButtonSeparatorProps) {
  return (
    <div
      className={cn(
        'w-px h-6 mx-1',
        'bg-[var(--color-text-secondary)]/20',
        className
      )}
    />
  );
}

export default IconButtonGroup;

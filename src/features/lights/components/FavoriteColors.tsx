'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface FavoriteColor {
  rgb?: [number, number, number];
  hs?: [number, number];
  colorTemp?: number;
}

export interface FavoriteColorsProps {
  colors?: FavoriteColor[];
  disabled?: boolean;
  editMode?: boolean;
  onColorSelect?: (color: FavoriteColor) => void;
  onAddColor?: () => void;
  onRemoveColor?: (index: number) => void;
  className?: string;
}

function getColorStyle(color: FavoriteColor): React.CSSProperties {
  if (color.rgb) {
    return {
      backgroundColor: `rgb(${color.rgb[0]}, ${color.rgb[1]}, ${color.rgb[2]})`,
    };
  }
  if (color.hs) {
    return {
      backgroundColor: `hsl(${color.hs[0]}, ${color.hs[1]}%, 50%)`,
    };
  }
  if (color.colorTemp) {
    const kelvin = 1000000 / color.colorTemp;
    if (kelvin < 4000) {
      return { backgroundColor: 'rgb(255, 180, 107)' };
    } else if (kelvin < 5500) {
      return { backgroundColor: 'rgb(255, 255, 255)' };
    } else {
      return { backgroundColor: 'rgb(166, 209, 255)' };
    }
  }
  return { backgroundColor: '#ccc' };
}

export function FavoriteColors({
  colors = [],
  disabled = false,
  editMode = false,
  onColorSelect,
  onAddColor,
  onRemoveColor,
  className,
}: FavoriteColorsProps) {
  if (colors.length === 0 && !editMode) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2',
        'p-3 rounded-[20px]',
        'bg-white/50 backdrop-blur-sm',
        'border border-transparent',
        className
      )}
    >
      {colors.map((color, index) => (
        <button
          key={index}
          type="button"
          disabled={disabled}
          onClick={() => onColorSelect?.(color)}
          className={cn(
            'relative w-8 h-8 rounded-full',
            'border-2 border-white',
            'shadow-[0_2px_8px_rgba(0,0,0,0.15)]',
            'transition-transform duration-150',
            !disabled && 'hover:scale-110 active:scale-95',
            disabled && 'opacity-50 cursor-not-allowed',
            'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(97,131,252,0.4)]'
          )}
          style={getColorStyle(color)}
        >
          {editMode && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onRemoveColor?.(index);
              }}
              className={cn(
                'absolute -top-1 -right-1',
                'w-4 h-4 rounded-full',
                'bg-red-500 text-white',
                'flex items-center justify-center',
                'text-xs font-bold',
                'cursor-pointer hover:bg-red-600'
              )}
            >
              ×
            </span>
          )}
        </button>
      ))}

      {editMode && (
        <button
          type="button"
          disabled={disabled}
          onClick={onAddColor}
          className={cn(
            'w-8 h-8 rounded-full',
            'border-2 border-dashed border-[var(--color-text-secondary)]/30',
            'flex items-center justify-center',
            'text-[var(--color-text-secondary)]/50',
            'transition-all duration-150',
            !disabled && 'hover:border-[var(--color-woow-blue)] hover:text-[var(--color-woow-blue)]',
            disabled && 'opacity-50 cursor-not-allowed',
            'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(97,131,252,0.4)]'
          )}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default FavoriteColors;

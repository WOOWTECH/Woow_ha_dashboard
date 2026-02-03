'use client';

import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';

/**
 * WoowColorRgbPicker - HA Core compatible RGB color wheel
 *
 * Replicates light-color-rgb-picker behavior:
 * - Circular color wheel with hue around circumference
 * - Saturation controlled by distance from center
 * - HSV to RGB conversion for accurate color selection
 * - Pointer capture for smooth dragging
 * - Haptic feedback on interaction
 */

export interface WoowColorRgbPickerProps {
  /** Current RGB color [r, g, b] (0-255 each) */
  rgbColor?: [number, number, number];
  /** Current HS color [hue, saturation] (hue: 0-360, sat: 0-100) */
  hsColor?: [number, number];
  /** Disable interactions */
  disabled?: boolean;
  /** Called with final color values */
  onColorChange?: (rgb: [number, number, number], hs: [number, number]) => void;
  /** Called during drag with current color, undefined on release */
  onColorChanging?: (rgb: [number, number, number] | undefined) => void;
  /** Additional CSS classes */
  className?: string;
}

// Haptic feedback helper
function forwardHaptic(hapticType: 'light' | 'medium' | 'selection') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    switch (hapticType) {
      case 'light':
      case 'selection':
        navigator.vibrate(10);
        break;
      case 'medium':
        navigator.vibrate(20);
        break;
    }
  }
}

// Color conversion utilities - matches HA Core exactly
function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  };
  return [
    Math.round(f(5) * 255),
    Math.round(f(3) * 255),
    Math.round(f(1) * 255),
  ];
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (d !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        break;
      case g:
        h = ((b - r) / d + 2) * 60;
        break;
      case b:
        h = ((r - g) / d + 4) * 60;
        break;
    }
  }

  return [h, s, v];
}

// Convert HS to wheel position (percentage from center)
function hsToPosition(h: number, s: number, radius: number): { x: number; y: number } {
  const angle = (h * Math.PI) / 180;
  const distance = (s / 100) * radius;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
  };
}

// Convert wheel position to HS
function positionToHs(x: number, y: number, radius: number): [number, number] {
  let angle = Math.atan2(y, x) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  const distance = Math.min(Math.sqrt(x * x + y * y), radius);
  const saturation = (distance / radius) * 100;
  return [angle, saturation];
}

export function WoowColorRgbPicker({
  rgbColor,
  hsColor,
  disabled = false,
  onColorChange,
  onColorChanging,
  className,
}: WoowColorRgbPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState(false);
  const [internalHs, setInternalHs] = useState<[number, number]>([0, 100]);

  // Sync external color when not dragging
  useEffect(() => {
    if (!pressed) {
      if (hsColor) {
        setInternalHs(hsColor);
      } else if (rgbColor) {
        const [h, s] = rgbToHsv(rgbColor[0], rgbColor[1], rgbColor[2]);
        setInternalHs([h, s * 100]);
      }
    }
  }, [hsColor, rgbColor, pressed]);

  // Get HS from pointer event position
  const getHsFromEvent = useCallback(
    (clientX: number, clientY: number): [number, number] | null => {
      const container = containerRef.current;
      if (!container) return null;

      const rect = container.getBoundingClientRect();
      const radius = rect.width / 2;
      const centerX = rect.left + radius;
      const centerY = rect.top + radius;

      const x = clientX - centerX;
      const y = clientY - centerY;

      // Note: negative y because CSS y-axis is inverted
      return positionToHs(x, -y, radius);
    },
    []
  );

  // Pointer event handlers
  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;

      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      setPressed(true);

      forwardHaptic('light');

      const hs = getHsFromEvent(e.clientX, e.clientY);
      if (hs) {
        setInternalHs(hs);
        const rgb = hsvToRgb(hs[0], hs[1] / 100, 1);
        onColorChanging?.(rgb);
      }
    },
    [disabled, getHsFromEvent, onColorChanging]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (disabled || !pressed) return;

      const hs = getHsFromEvent(e.clientX, e.clientY);
      if (hs) {
        setInternalHs(hs);
        const rgb = hsvToRgb(hs[0], hs[1] / 100, 1);
        onColorChanging?.(rgb);
      }
    },
    [disabled, pressed, getHsFromEvent, onColorChanging]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;

      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      setPressed(false);

      forwardHaptic('light');

      const hs = getHsFromEvent(e.clientX, e.clientY);
      if (hs) {
        setInternalHs(hs);
        const rgb = hsvToRgb(hs[0], hs[1] / 100, 1);
        onColorChanging?.(undefined);
        onColorChange?.(rgb, hs);
      }
    },
    [disabled, getHsFromEvent, onColorChange, onColorChanging]
  );

  const handlePointerCancel = useCallback(() => {
    setPressed(false);
    onColorChanging?.(undefined);
  }, [onColorChanging]);

  // Compute thumb position (percentage from center, 0-100)
  const thumbPosition = useMemo(() => {
    const radius = 100; // Percentage based
    return hsToPosition(internalHs[0], internalHs[1], radius);
  }, [internalHs]);

  // Compute selected color for thumb
  const selectedColor = useMemo(() => {
    return hsvToRgb(internalHs[0], internalHs[1] / 100, 1);
  }, [internalHs]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative touch-none select-none',
        // Woowtech sizing - 200px wheel
        'w-[200px] h-[200px]',
        'rounded-full',
        // Woowtech glass shadow
        'shadow-[0_8px_30px_rgb(0,0,0,0.08)]',
        disabled ? 'cursor-not-allowed opacity-50 grayscale' : 'cursor-pointer',
        // Press effect
        pressed && 'scale-[0.98]',
        'transition-transform duration-150',
        className
      )}
      style={{
        // Color wheel gradient - matches HA Core
        background: `conic-gradient(
          from 90deg,
          hsl(0, 100%, 50%),
          hsl(30, 100%, 50%),
          hsl(60, 100%, 50%),
          hsl(90, 100%, 50%),
          hsl(120, 100%, 50%),
          hsl(150, 100%, 50%),
          hsl(180, 100%, 50%),
          hsl(210, 100%, 50%),
          hsl(240, 100%, 50%),
          hsl(270, 100%, 50%),
          hsl(300, 100%, 50%),
          hsl(330, 100%, 50%),
          hsl(360, 100%, 50%)
        )`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      {/* Saturation overlay - white center fading to transparent edge */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, white 0%, transparent 70%)',
        }}
      />

      {/* Woowtech glass border overlay */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.4)',
        }}
      />

      {/* Color thumb/indicator */}
      <div
        className={cn(
          'absolute w-7 h-7 rounded-full',
          // Woowtech glass styling for thumb
          'border-[3px] border-white',
          'shadow-[0_4px_12px_rgba(0,0,0,0.3)]',
          'transition-transform duration-100',
          pressed && 'scale-110 transition-none',
          '-translate-x-1/2 -translate-y-1/2'
        )}
        style={{
          left: `calc(50% + ${thumbPosition.x}%)`,
          top: `calc(50% - ${thumbPosition.y}%)`,
          backgroundColor: `rgb(${selectedColor[0]}, ${selectedColor[1]}, ${selectedColor[2]})`,
        }}
      />
    </div>
  );
}

export default WoowColorRgbPicker;

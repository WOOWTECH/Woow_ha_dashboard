'use client';

import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';

export interface LightColorRgbPickerProps {
  rgbColor?: [number, number, number];
  hsColor?: [number, number];
  disabled?: boolean;
  onColorChange?: (rgb: [number, number, number], hs: [number, number]) => void;
  onColorChanging?: (rgb: [number, number, number] | undefined) => void;
  className?: string;
}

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

function hsToPosition(h: number, s: number, radius: number): { x: number; y: number } {
  const angle = (h * Math.PI) / 180;
  const distance = (s / 100) * radius;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
  };
}

function positionToHs(x: number, y: number, radius: number): [number, number] {
  let angle = Math.atan2(y, x) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  const distance = Math.min(Math.sqrt(x * x + y * y), radius);
  const saturation = (distance / radius) * 100;
  return [angle, saturation];
}

export function LightColorRgbPicker({
  rgbColor,
  hsColor,
  disabled = false,
  onColorChange,
  onColorChanging,
  className,
}: LightColorRgbPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState(false);
  const [internalHs, setInternalHs] = useState<[number, number]>([0, 100]);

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

  const getHsFromEvent = useCallback((clientX: number, clientY: number): [number, number] | null => {
    const container = containerRef.current;
    if (!container) return null;

    const rect = container.getBoundingClientRect();
    const radius = rect.width / 2;
    const centerX = rect.left + radius;
    const centerY = rect.top + radius;

    const x = clientX - centerX;
    const y = clientY - centerY;

    return positionToHs(x, -y, radius);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (disabled) return;

    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setPressed(true);

    const hs = getHsFromEvent(e.clientX, e.clientY);
    if (hs) {
      setInternalHs(hs);
      const rgb = hsvToRgb(hs[0], hs[1] / 100, 1);
      onColorChanging?.(rgb);
    }
  }, [disabled, getHsFromEvent, onColorChanging]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (disabled || !pressed) return;

    const hs = getHsFromEvent(e.clientX, e.clientY);
    if (hs) {
      setInternalHs(hs);
      const rgb = hsvToRgb(hs[0], hs[1] / 100, 1);
      onColorChanging?.(rgb);
    }
  }, [disabled, pressed, getHsFromEvent, onColorChanging]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (disabled) return;

    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setPressed(false);

    const hs = getHsFromEvent(e.clientX, e.clientY);
    if (hs) {
      setInternalHs(hs);
      const rgb = hsvToRgb(hs[0], hs[1] / 100, 1);
      onColorChanging?.(undefined);
      onColorChange?.(rgb, hs);
    }
  }, [disabled, getHsFromEvent, onColorChange, onColorChanging]);

  const handlePointerCancel = useCallback(() => {
    setPressed(false);
    onColorChanging?.(undefined);
  }, [onColorChanging]);

  const thumbPosition = useMemo(() => {
    const radius = 100;
    return hsToPosition(internalHs[0], internalHs[1], radius);
  }, [internalHs]);

  const selectedColor = useMemo(() => {
    return hsvToRgb(internalHs[0], internalHs[1] / 100, 1);
  }, [internalHs]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative touch-none select-none',
        'w-[200px] h-[200px]',
        'rounded-full',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className
      )}
      style={{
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
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, white 0%, transparent 70%)',
        }}
      />

      <div
        className={cn(
          'absolute w-6 h-6 rounded-full',
          'border-[3px] border-white',
          'shadow-[0_2px_8px_rgba(0,0,0,0.3)]',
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

export default LightColorRgbPicker;

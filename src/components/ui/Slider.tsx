"use client";

import React, { useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils/cn";

interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  onChangeEnd,
  disabled = false,
  className,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragValue, setDragValue] = useState<number | null>(null);

  // Use drag value while dragging, otherwise use prop value
  const displayValue = dragValue !== null ? dragValue : value;

  const calculateValue = useCallback(
    (clientX: number, track: HTMLDivElement): number => {
      const rect = track.getBoundingClientRect();
      const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const rawValue = min + percentage * (max - min);
      const steppedValue = Math.round(rawValue / step) * step;
      return Math.max(min, Math.min(max, steppedValue));
    },
    [min, max, step]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (disabled) return;
      const track = trackRef.current;
      if (!track) return;

      const newValue = calculateValue(e.clientX, track);
      setDragValue(newValue);
      onChange(newValue);

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const moveValue = calculateValue(moveEvent.clientX, track);
        setDragValue(moveValue);
        onChange(moveValue);
      };

      const handleMouseUp = () => {
        const finalValue = dragValue ?? value;
        setDragValue(null);
        onChangeEnd?.(finalValue);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    },
    [disabled, calculateValue, onChange, onChangeEnd, dragValue, value]
  );

  const percentage = ((displayValue - min) / (max - min)) * 100;
  const isDragging = dragValue !== null;

  return (
    <div
      ref={trackRef}
      className={cn(
        "relative h-2 w-full rounded-full cursor-pointer",
        "bg-bg-secondary",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      onMouseDown={handleMouseDown}
    >
      {/* Filled track */}
      <div
        className="absolute inset-y-0 left-0 rounded-full bg-accent transition-all"
        style={{ width: `${percentage}%` }}
      />

      {/* Thumb */}
      <div
        className={cn(
          "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4",
          "rounded-full bg-white border-2 border-accent shadow-md",
          "transition-transform",
          isDragging && "scale-110",
          !disabled && "hover:scale-110"
        )}
        style={{ left: `${percentage}%` }}
      />
    </div>
  );
}

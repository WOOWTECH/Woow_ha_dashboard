import React, { useRef, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils/cn";

export interface WoowSliderProps {
  value: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  className?: string;
  renderTrack?: (percentage: number) => React.ReactNode;
  disabled?: boolean;
}

export function WoowSlider({
  value,
  min = 0,
  max = 100,
  onChange,
  onChangeEnd,
  className,
  renderTrack,
  disabled,
}: WoowSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    if (!isDragging) {
      setLocalValue(value);
    }
  }, [value, isDragging]);

  const updateValue = useCallback(
    (clientX: number, commit = false) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const newValue = Math.round(min + percentage * (max - min));

      setLocalValue(newValue);
      
      if (commit) {
        onChangeEnd?.(newValue);
      } else {
        onChange?.(newValue);
      }
    },
    [min, max, onChange, onChangeEnd]
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    if (disabled) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateValue(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || disabled) return;
    updateValue(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging || disabled) return;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    updateValue(e.clientX, true);
  };

  const percentage = Math.max(0, Math.min(1, (localValue - min) / (max - min)));

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-14 w-full select-none touch-none rounded-[20px] cursor-pointer",
        "bg-white/10 backdrop-blur-md overflow-hidden transition-colors",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {renderTrack ? (
        renderTrack(percentage)
      ) : (
        <div 
          className="absolute inset-0 bg-white/20 transition-all duration-75 ease-out"
          style={{ width: `${percentage * 100}%` }}
        />
      )}

      <div 
        className={cn(
          "absolute top-0 bottom-0 w-[2px] bg-white/50 shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-opacity",
           isDragging ? "opacity-100" : "opacity-0"
        )}
        style={{ left: `${percentage * 100}%` }}
      />
    </div>
  );
}

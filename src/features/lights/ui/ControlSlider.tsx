"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * ControlSlider - HA Core-consistent slider with Woowtech styling
 *
 * Replicates ha-control-slider behavior:
 * - Supports both "bar" and "cursor" modes
 * - Vertical or horizontal orientation
 * - Touch-optimized with 40px minimum touch area
 * - Tooltip on drag
 * - Keyboard accessibility (Arrow, Page, Home/End)
 */

export type SliderMode = "start" | "end" | "cursor";

export interface ControlSliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  mode?: SliderMode;
  vertical?: boolean;
  inverted?: boolean;
  disabled?: boolean;
  showTooltip?: boolean;
  formatTooltip?: (value: number) => string;
  onChange?: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  className?: string;
  trackClassName?: string;
  fillClassName?: string;
  // Custom track rendering for gradients
  renderTrack?: (percentage: number) => React.ReactNode;
  // Accessibility
  ariaLabel?: string;
}

export function ControlSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  mode = "start",
  vertical = false,
  inverted = false,
  disabled = false,
  showTooltip = true,
  formatTooltip,
  onChange,
  onChangeEnd,
  className,
  trackClassName,
  fillClassName,
  renderTrack,
  ariaLabel,
}: ControlSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  // Sync external value when not dragging
  useEffect(() => {
    if (!isDragging) {
      setLocalValue(value);
    }
  }, [value, isDragging]);

  // Calculate percentage from value
  const percentage = Math.max(0, Math.min(1, (localValue - min) / (max - min)));

  // Apply inversion if needed
  const displayPercentage = inverted ? 1 - percentage : percentage;

  // Step the value to nearest step
  const steppedValue = useCallback((val: number) => {
    return Math.round(val / step) * step;
  }, [step]);

  // Convert pointer position to value
  const getValueFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      if (!containerRef.current) return localValue;

      const rect = containerRef.current.getBoundingClientRect();
      let pct: number;

      if (vertical) {
        // Vertical: top = max, bottom = min (inverted by default in HA)
        pct = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      } else {
        pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      }

      if (inverted) {
        pct = 1 - pct;
      }

      const rawValue = min + pct * (max - min);
      return steppedValue(rawValue);
    },
    [vertical, inverted, min, max, localValue, steppedValue]
  );

  // Pointer handlers - HA Core style
  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;

      e.preventDefault();
      setIsDragging(true);
      setTooltipVisible(true);
      e.currentTarget.setPointerCapture(e.pointerId);

      const newValue = getValueFromEvent(e.clientX, e.clientY);
      setLocalValue(newValue);
      onChange?.(newValue);
    },
    [disabled, getValueFromEvent, onChange]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging || disabled) return;

      const newValue = getValueFromEvent(e.clientX, e.clientY);
      setLocalValue(newValue);
      onChange?.(newValue);
    },
    [isDragging, disabled, getValueFromEvent, onChange]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging || disabled) return;

      setIsDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);

      const finalValue = getValueFromEvent(e.clientX, e.clientY);
      setLocalValue(finalValue);
      onChangeEnd?.(finalValue);

      // Hide tooltip after delay (HA Core behavior)
      setTimeout(() => setTooltipVisible(false), 500);
    },
    [isDragging, disabled, getValueFromEvent, onChangeEnd]
  );

  // Keyboard handlers - HA Core a11y
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled) return;

      let newValue = localValue;
      const largeStep = (max - min) / 10;

      switch (e.key) {
        case "ArrowUp":
        case "ArrowRight":
          newValue = Math.min(max, localValue + step);
          break;
        case "ArrowDown":
        case "ArrowLeft":
          newValue = Math.max(min, localValue - step);
          break;
        case "PageUp":
          newValue = Math.min(max, localValue + largeStep);
          break;
        case "PageDown":
          newValue = Math.max(min, localValue - largeStep);
          break;
        case "Home":
          newValue = min;
          break;
        case "End":
          newValue = max;
          break;
        default:
          return;
      }

      e.preventDefault();
      newValue = steppedValue(newValue);
      setLocalValue(newValue);
      onChange?.(newValue);
      onChangeEnd?.(newValue);
    },
    [disabled, localValue, min, max, step, steppedValue, onChange, onChangeEnd]
  );

  // Tooltip content
  const tooltipText = formatTooltip
    ? formatTooltip(localValue)
    : `${Math.round(localValue)}`;

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuenow={localValue}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-orientation={vertical ? "vertical" : "horizontal"}
      aria-disabled={disabled}
      className={cn(
        "relative select-none touch-none rounded-[20px] overflow-hidden",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6183FC]/50",
        "transition-transform duration-150",
        vertical ? "w-[100px] h-[300px]" : "h-14 w-full",
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
        isDragging && "scale-[1.02]",
        className
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      {/* Track background */}
      <div
        className={cn(
          "absolute inset-0 bg-white/10 backdrop-blur-sm",
          trackClassName
        )}
      />

      {/* Custom or default fill track */}
      {renderTrack ? (
        renderTrack(percentage)
      ) : (
        <div
          className={cn(
            "absolute transition-all duration-75 ease-out",
            vertical
              ? "inset-x-0 bottom-0"
              : "inset-y-0 left-0",
            fillClassName || "bg-white/30"
          )}
          style={
            vertical
              ? { height: `${displayPercentage * 100}%` }
              : { width: `${displayPercentage * 100}%` }
          }
        />
      )}

      {/* Cursor indicator (cursor mode) */}
      {mode === "cursor" && (
        <div
          className={cn(
            "absolute rounded-full bg-white shadow-lg transition-opacity",
            vertical
              ? "left-1/2 -translate-x-1/2 w-8 h-8"
              : "top-1/2 -translate-y-1/2 w-8 h-8",
            isDragging ? "opacity-100 scale-110" : "opacity-80"
          )}
          style={
            vertical
              ? { bottom: `calc(${displayPercentage * 100}% - 16px)` }
              : { left: `calc(${displayPercentage * 100}% - 16px)` }
          }
        />
      )}

      {/* Edge indicator (bar mode) */}
      {mode !== "cursor" && (
        <div
          className={cn(
            "absolute bg-white/60 shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-opacity",
            vertical
              ? "left-0 right-0 h-[2px]"
              : "top-0 bottom-0 w-[2px]",
            isDragging ? "opacity-100" : "opacity-0"
          )}
          style={
            vertical
              ? { bottom: `${displayPercentage * 100}%` }
              : { left: `${displayPercentage * 100}%` }
          }
        />
      )}

      {/* Tooltip */}
      {showTooltip && tooltipVisible && (
        <div
          className={cn(
            "absolute pointer-events-none z-10",
            "px-3 py-1.5 rounded-[12px]",
            "bg-white/90 backdrop-blur-md shadow-lg",
            "text-sm font-semibold text-[#212121] font-['Outfit']",
            "transform transition-opacity duration-150",
            vertical
              ? "left-full ml-3 -translate-y-1/2"
              : "bottom-full mb-3 left-1/2 -translate-x-1/2"
          )}
          style={
            vertical
              ? { bottom: `${displayPercentage * 100}%` }
              : { left: `${displayPercentage * 100}%` }
          }
        >
          {tooltipText}
        </div>
      )}
    </div>
  );
}

'use client';

import React, {
  useRef,
  useState,
  useCallback,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { cn } from '@/lib/utils';

/**
 * WoowControlSlider - HA Core compatible slider with Woowtech styling
 *
 * This component replicates the exact interaction behavior of ha-control-slider
 * from Home Assistant Core while applying Woowtech design tokens.
 *
 * Key HA Core behaviors preserved:
 * - Pointer capture for smooth dragging
 * - Haptic feedback integration
 * - Keyboard accessibility (Arrow keys, Home/End, PageUp/PageDown)
 * - Value clamping and stepping
 * - Tooltip positioning following value
 */

type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';
type TooltipMode = 'never' | 'always' | 'interaction';
type SliderMode = 'start' | 'end' | 'cursor';

export interface WoowControlSliderProps {
  /** Current value */
  value?: number;
  /** Minimum value (default: 0) */
  min?: number;
  /** Maximum value (default: 100) */
  max?: number;
  /** Step increment (default: 1) */
  step?: number;
  /** Disable interactions */
  disabled?: boolean;
  /** Vertical orientation */
  vertical?: boolean;
  /** Show handle indicator */
  showHandle?: boolean;
  /** Invert value direction */
  inverted?: boolean;
  /** Fill mode: 'start' fills from start, 'end' fills to end, 'cursor' shows position only */
  mode?: SliderMode;
  /** Unit suffix for tooltip display */
  unit?: string;
  /** Tooltip position relative to slider */
  tooltipPosition?: TooltipPosition;
  /** When to show tooltip */
  tooltipMode?: TooltipMode;
  /** Custom tooltip formatter */
  formatTooltip?: (value: number) => string;
  /** Accessibility label */
  label?: string;
  /** Called during drag with current value, undefined on release */
  onSliderMoved?: (value: number | undefined) => void;
  /** Called on drag end with final value */
  onValueChanged?: (value: number) => void;
  /** Custom background (for gradients like color temp) */
  backgroundSlot?: React.ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Slider fill color */
  sliderColor?: string;
  /** Track background color */
  backgroundColor?: string;
}

export interface WoowControlSliderRef {
  focus: () => void;
}

const A11Y_KEY_CODES = new Set([
  'ArrowRight',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
]);

// Haptic feedback helper - matches HA Core forwardHaptic
function forwardHaptic(hapticType: 'success' | 'warning' | 'failure' | 'light' | 'medium' | 'heavy' | 'selection') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    switch (hapticType) {
      case 'light':
      case 'selection':
        navigator.vibrate(10);
        break;
      case 'medium':
        navigator.vibrate(20);
        break;
      case 'heavy':
        navigator.vibrate(30);
        break;
      case 'success':
        navigator.vibrate([10, 50, 10]);
        break;
      case 'warning':
        navigator.vibrate([20, 40, 20]);
        break;
      case 'failure':
        navigator.vibrate([30, 30, 30, 30, 30]);
        break;
    }
  }
}

export const WoowControlSlider = forwardRef<WoowControlSliderRef, WoowControlSliderProps>(
  (
    {
      value,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      vertical = false,
      showHandle = false,
      inverted = false,
      mode = 'start',
      unit,
      tooltipPosition,
      tooltipMode = 'interaction',
      formatTooltip,
      label,
      onSliderMoved,
      onValueChanged,
      backgroundSlot,
      className,
      sliderColor,
      backgroundColor,
    },
    ref
  ) => {
    const sliderRef = useRef<HTMLDivElement>(null);
    const tooltipTimeoutRef = useRef<number | null>(null);
    const savedValueRef = useRef<number | undefined>(undefined);

    const [pressed, setPressed] = useState(false);
    const [tooltipVisible, setTooltipVisible] = useState(false);
    const [internalValue, setInternalValue] = useState(value);

    // Sync external value when not dragging
    useEffect(() => {
      if (!pressed) {
        setInternalValue(value);
      }
    }, [value, pressed]);

    useImperativeHandle(ref, () => ({
      focus: () => sliderRef.current?.focus(),
    }));

    // Value utilities - matches HA Core exactly
    const boundedValue = useCallback(
      (val: number) => Math.min(Math.max(val, min), max),
      [min, max]
    );

    const steppedValue = useCallback(
      (val: number) => Math.round(val / step) * step,
      [step]
    );

    const valueToPercentage = useCallback(
      (val: number) => {
        const percentage = (boundedValue(val) - min) / (max - min);
        return inverted ? 1 - percentage : percentage;
      },
      [boundedValue, min, max, inverted]
    );

    const percentageToValue = useCallback(
      (percentage: number) => {
        return (max - min) * (inverted ? 1 - percentage : percentage) + min;
      },
      [min, max, inverted]
    );

    // Tooltip management
    const showTooltip = useCallback(() => {
      if (tooltipTimeoutRef.current != null) {
        window.clearTimeout(tooltipTimeoutRef.current);
        tooltipTimeoutRef.current = null;
      }
      setTooltipVisible(true);
    }, []);

    const hideTooltip = useCallback((delay?: number) => {
      if (!delay) {
        setTooltipVisible(false);
        return;
      }
      tooltipTimeoutRef.current = window.setTimeout(() => {
        setTooltipVisible(false);
        tooltipTimeoutRef.current = null;
      }, delay);
    }, []);

    const formatValue = useCallback(
      (val: number) => {
        if (formatTooltip) {
          return formatTooltip(val);
        }
        const formatted = Math.round(val).toString();
        return unit ? `${formatted}${unit}` : formatted;
      },
      [unit, formatTooltip]
    );

    // Position calculation from pointer event - HA Core pattern
    const getPercentageFromEvent = useCallback(
      (clientX: number, clientY: number) => {
        const rect = sliderRef.current?.getBoundingClientRect();
        if (!rect) return 0;

        if (vertical) {
          const y = clientY;
          const offset = rect.top;
          const total = rect.height;
          return Math.max(Math.min(1, 1 - (y - offset) / total), 0);
        }

        const x = clientX;
        const offset = rect.left;
        const total = rect.width;
        return Math.max(Math.min(1, (x - offset) / total), 0);
      },
      [vertical]
    );

    // Pointer event handlers - matches HA Core ha-control-slider
    const handlePointerDown = useCallback(
      (e: React.PointerEvent) => {
        if (disabled) return;

        e.preventDefault();
        (e.target as HTMLElement).setPointerCapture(e.pointerId);

        setPressed(true);
        showTooltip();
        savedValueRef.current = internalValue;

        // Haptic feedback on interaction start
        forwardHaptic('light');

        const percentage = getPercentageFromEvent(e.clientX, e.clientY);
        const newValue = steppedValue(percentageToValue(percentage));
        setInternalValue(newValue);
        onSliderMoved?.(newValue);
      },
      [
        disabled,
        showTooltip,
        internalValue,
        getPercentageFromEvent,
        steppedValue,
        percentageToValue,
        onSliderMoved,
      ]
    );

    const handlePointerMove = useCallback(
      (e: React.PointerEvent) => {
        if (disabled || !pressed) return;

        const percentage = getPercentageFromEvent(e.clientX, e.clientY);
        const newValue = percentageToValue(percentage);
        setInternalValue(newValue);
        onSliderMoved?.(steppedValue(newValue));
      },
      [
        disabled,
        pressed,
        getPercentageFromEvent,
        percentageToValue,
        steppedValue,
        onSliderMoved,
      ]
    );

    const handlePointerUp = useCallback(
      (e: React.PointerEvent) => {
        if (disabled) return;

        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        setPressed(false);
        hideTooltip(500);

        const percentage = getPercentageFromEvent(e.clientX, e.clientY);
        const newValue = steppedValue(percentageToValue(percentage));
        setInternalValue(newValue);
        onSliderMoved?.(undefined);
        onValueChanged?.(newValue);

        // Haptic feedback on value commit
        forwardHaptic('light');
      },
      [
        disabled,
        hideTooltip,
        getPercentageFromEvent,
        steppedValue,
        percentageToValue,
        onSliderMoved,
        onValueChanged,
      ]
    );

    const handlePointerCancel = useCallback(() => {
      if (disabled) return;
      setPressed(false);
      hideTooltip();
      setInternalValue(savedValueRef.current);
      onSliderMoved?.(undefined);
    }, [disabled, hideTooltip, onSliderMoved]);

    // Keyboard handling - matches HA Core accessibility
    const tenPercentStep = Math.max(step, (max - min) / 10);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        if (!A11Y_KEY_CODES.has(e.code)) return;
        e.preventDefault();

        let newValue = internalValue ?? min;

        switch (e.code) {
          case 'ArrowRight':
          case 'ArrowUp':
            newValue = boundedValue(newValue + step);
            break;
          case 'ArrowLeft':
          case 'ArrowDown':
            newValue = boundedValue(newValue - step);
            break;
          case 'PageUp':
            newValue = steppedValue(boundedValue(newValue + tenPercentStep));
            break;
          case 'PageDown':
            newValue = steppedValue(boundedValue(newValue - tenPercentStep));
            break;
          case 'Home':
            newValue = min;
            break;
          case 'End':
            newValue = max;
            break;
        }

        setInternalValue(newValue);
        showTooltip();
        onSliderMoved?.(newValue);
        forwardHaptic('selection');
      },
      [
        internalValue,
        min,
        boundedValue,
        step,
        steppedValue,
        tenPercentStep,
        max,
        showTooltip,
        onSliderMoved,
      ]
    );

    const handleKeyUp = useCallback(
      (e: React.KeyboardEvent) => {
        if (!A11Y_KEY_CODES.has(e.code)) return;
        e.preventDefault();
        hideTooltip(500);
        onSliderMoved?.(undefined);
        if (internalValue !== undefined) {
          onValueChanged?.(internalValue);
        }
      },
      [hideTooltip, internalValue, onSliderMoved, onValueChanged]
    );

    // Computed values
    const percentage = valueToPercentage(internalValue ?? min);
    const displayValue = steppedValue(internalValue ?? min);
    const resolvedTooltipPosition = tooltipPosition ?? (vertical ? 'left' : 'top');
    const isTooltipVisible =
      tooltipMode === 'always' ||
      (tooltipVisible && tooltipMode === 'interaction');

    return (
      <div
        className={cn(
          'relative touch-none select-none',
          // Woowtech sizing - 48px touch target (HA Core uses 40px)
          vertical ? 'w-12 h-full min-h-[200px]' : 'h-12 w-full',
          className
        )}
        style={
          {
            '--slider-value': percentage,
            '--slider-color': sliderColor ?? 'var(--color-woow-blue)',
            '--slider-bg': backgroundColor ?? 'rgba(255, 255, 255, 0.3)',
          } as React.CSSProperties
        }
      >
        <div
          ref={sliderRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuenow={displayValue}
          aria-valuetext={formatValue(displayValue)}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-orientation={vertical ? 'vertical' : 'horizontal'}
          aria-disabled={disabled}
          className={cn(
            'relative h-full w-full overflow-hidden outline-none',
            // Woowtech glass morphism styling
            'rounded-[20px]',
            'backdrop-blur-sm',
            'border border-transparent',
            'shadow-[0_8px_30px_rgb(0,0,0,0.04)]',
            disabled ? 'cursor-not-allowed opacity-50 grayscale' : 'cursor-pointer',
            // Woowtech focus ring
            'focus-visible:ring-[3px] focus-visible:ring-[rgba(97,131,252,0.4)]',
            'transition-all duration-200',
            // Pressed state - Woowtech press effect
            pressed && 'scale-[0.99] shadow-[0_4px_15px_rgb(0,0,0,0.06)]'
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
        >
          {/* Background track */}
          <div
            className="absolute inset-0 rounded-[20px]"
            style={{ backgroundColor: 'var(--slider-bg)' }}
          />

          {/* Custom background slot (for gradients) */}
          {backgroundSlot && (
            <div className="absolute inset-0 rounded-[20px] overflow-hidden">
              {backgroundSlot}
            </div>
          )}

          {/* Fill indicator */}
          {mode === 'cursor' ? (
            // Cursor mode - position indicator only (for color temp)
            internalValue != null && (
              <div
                className={cn(
                  'absolute bg-white rounded-[6px] shadow-md',
                  'transition-[left,bottom] duration-150 ease-out',
                  pressed && 'transition-none',
                  vertical
                    ? 'left-1 right-1 h-[12px]'
                    : 'top-1 bottom-1 w-[12px]'
                )}
                style={
                  vertical
                    ? { bottom: `calc(var(--slider-value) * (100% - 16px) + 4px)` }
                    : { left: `calc(var(--slider-value) * (100% - 16px) + 4px)` }
                }
              >
                {/* Handle grip lines */}
                <div
                  className={cn(
                    'absolute bg-[var(--color-text-secondary)]/40 rounded-full',
                    'inset-0 m-auto',
                    vertical ? 'h-[3px] w-1/2' : 'w-[3px] h-1/2'
                  )}
                />
              </div>
            )
          ) : (
            // Fill mode - colored fill bar (for brightness)
            <div
              className={cn(
                'absolute h-full w-full',
                'rounded-[18px]',
                'transition-transform duration-150 ease-out',
                pressed && 'transition-none',
                // Handle indicator
                showHandle && 'after:block',
                !showHandle && 'after:hidden',
                'after:absolute after:bg-white after:rounded-[4px]',
                'after:content-[""] after:shadow-sm',
                vertical
                  ? cn(
                      'after:left-0 after:right-0 after:mx-auto after:w-1/2 after:h-[4px]',
                      mode === 'end' ? 'after:bottom-[6px]' : 'after:top-[6px]'
                    )
                  : cn(
                      'after:top-0 after:bottom-0 after:my-auto after:h-1/2 after:w-[4px]',
                      mode === 'end' ? 'after:left-[6px]' : 'after:right-[6px]'
                    )
              )}
              style={{
                // Woowtech gradient fill for brightness
                background: `linear-gradient(${vertical ? '0deg' : '90deg'}, var(--slider-color), var(--slider-color))`,
                transform: vertical
                  ? mode === 'end'
                    ? `translate3d(0, calc((0 - var(--slider-value)) * ${showHandle ? 'calc(100% - 16px)' : '100%'}), 0)`
                    : `translate3d(0, calc((1 - var(--slider-value)) * ${showHandle ? 'calc(100% - 16px)' : '100%'}), 0)`
                  : mode === 'end'
                    ? `translate3d(calc(var(--slider-value) * ${showHandle ? 'calc(100% - 16px)' : '100%'}), 0, 0)`
                    : `translate3d(calc((var(--slider-value) - 1) * ${showHandle ? 'calc(100% - 16px)' : '100%'}), 0, 0)`,
              }}
            />
          )}
        </div>

        {/* Tooltip - Woowtech glass styling */}
        {tooltipMode !== 'never' && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none select-none absolute z-10',
              'whitespace-nowrap',
              // Woowtech glass tooltip
              'bg-white/90 backdrop-blur-md',
              'text-[var(--color-text-primary)]',
              'font-display text-sm font-semibold',
              'rounded-[12px] px-3 py-1.5',
              'border border-transparent',
              'shadow-[0_8px_30px_rgba(97,131,252,0.15)]',
              // Visibility transition
              'opacity-0 transition-opacity duration-200',
              isTooltipVisible && 'opacity-100',
              // Position classes
              resolvedTooltipPosition === 'top' &&
                'bottom-full mb-3 left-1/2 -translate-x-1/2',
              resolvedTooltipPosition === 'bottom' &&
                'top-full mt-3 left-1/2 -translate-x-1/2',
              resolvedTooltipPosition === 'left' &&
                'right-full mr-3 top-1/2 -translate-y-1/2',
              resolvedTooltipPosition === 'right' &&
                'left-full ml-3 top-1/2 -translate-y-1/2'
            )}
            style={
              !vertical &&
              (resolvedTooltipPosition === 'top' ||
                resolvedTooltipPosition === 'bottom')
                ? {
                    left: `calc(${percentage * 100}%)`,
                    transform: 'translateX(-50%)',
                  }
                : vertical &&
                    (resolvedTooltipPosition === 'left' ||
                      resolvedTooltipPosition === 'right')
                  ? {
                      bottom: `calc(${percentage * 100}%)`,
                      transform: 'translateY(50%)',
                    }
                  : undefined
            }
          >
            {formatValue(displayValue)}
          </span>
        )}
      </div>
    );
  }
);

WoowControlSlider.displayName = 'WoowControlSlider';

export default WoowControlSlider;

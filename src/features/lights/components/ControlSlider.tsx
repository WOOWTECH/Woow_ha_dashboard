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

type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';
type TooltipMode = 'never' | 'always' | 'interaction';
type SliderMode = 'start' | 'end' | 'cursor';

export interface ControlSliderProps {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  vertical?: boolean;
  showHandle?: boolean;
  inverted?: boolean;
  mode?: SliderMode;
  unit?: string;
  tooltipPosition?: TooltipPosition;
  tooltipMode?: TooltipMode;
  label?: string;
  onSliderMoved?: (value: number | undefined) => void;
  onValueChanged?: (value: number) => void;
  backgroundSlot?: React.ReactNode;
  className?: string;
  sliderColor?: string;
  backgroundColor?: string;
}

export interface ControlSliderRef {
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

export const ControlSlider = forwardRef<ControlSliderRef, ControlSliderProps>(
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

    useEffect(() => {
      if (!pressed) {
        setInternalValue(value);
      }
    }, [value, pressed]);

    useImperativeHandle(ref, () => ({
      focus: () => sliderRef.current?.focus(),
    }));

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

    const showTooltip = useCallback(() => {
      if (tooltipTimeoutRef.current != null) {
        window.clearTimeout(tooltipTimeoutRef.current);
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
      }, delay);
    }, []);

    const formatValue = useCallback(
      (val: number) => {
        const formatted = Math.round(val).toString();
        return unit ? `${formatted}${unit}` : formatted;
      },
      [unit]
    );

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

    const handlePointerDown = useCallback(
      (e: React.PointerEvent) => {
        if (disabled) return;

        e.preventDefault();
        (e.target as HTMLElement).setPointerCapture(e.pointerId);

        setPressed(true);
        showTooltip();
        savedValueRef.current = internalValue;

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
        hideTooltip();

        const percentage = getPercentageFromEvent(e.clientX, e.clientY);
        const newValue = steppedValue(percentageToValue(percentage));
        setInternalValue(newValue);
        onSliderMoved?.(undefined);
        onValueChanged?.(newValue);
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
    }, [disabled, hideTooltip]);

    const tenPercentStep = Math.max(step, (max - min) / 10);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        if (!A11Y_KEY_CODES.has(e.code)) return;
        e.preventDefault();

        let newValue = internalValue ?? 0;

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
      },
      [
        internalValue,
        boundedValue,
        step,
        steppedValue,
        tenPercentStep,
        min,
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
        if (internalValue !== undefined) {
          onValueChanged?.(internalValue);
        }
      },
      [hideTooltip, internalValue, onValueChanged]
    );

    const percentage = valueToPercentage(internalValue ?? 0);
    const displayValue = steppedValue(internalValue ?? 0);
    const resolvedTooltipPosition =
      tooltipPosition ?? (vertical ? 'left' : 'top');
    const isTooltipVisible =
      tooltipMode === 'always' ||
      (tooltipVisible && tooltipMode === 'interaction');

    return (
      <div
        className={cn(
          'relative touch-none select-none',
          vertical ? 'w-11 h-full' : 'h-11 w-full',
          className
        )}
        style={
          {
            '--slider-value': percentage,
            '--slider-color': sliderColor ?? 'var(--color-woow-blue)',
            '--slider-bg': backgroundColor ?? 'rgba(100, 116, 139, 0.2)',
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
            'rounded-[20px]',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            'focus-visible:ring-[3px] focus-visible:ring-[rgba(97,131,252,0.4)]',
            'transition-shadow duration-200'
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
        >
          <div
            className="absolute inset-0 opacity-100"
            style={{ backgroundColor: 'var(--slider-bg)' }}
          />

          {backgroundSlot && (
            <div className="absolute inset-0">{backgroundSlot}</div>
          )}

          {mode === 'cursor' ? (
            internalValue != null && (
              <div
                className={cn(
                  'absolute bg-white rounded-[4px] shadow-md',
                  'transition-[left,bottom] duration-200',
                  pressed && 'transition-none',
                  vertical
                    ? 'left-0 right-0 h-[11px]'
                    : 'top-0 bottom-0 w-[11px]'
                )}
                style={
                  vertical
                    ? { bottom: `calc(var(--slider-value) * (100% - 11px))` }
                    : { left: `calc(var(--slider-value) * (100% - 11px))` }
                }
              >
                <div
                  className={cn(
                    'absolute bg-[var(--color-text-secondary)] rounded-[4px]',
                    'inset-0 m-auto',
                    vertical ? 'h-[4px] w-1/2' : 'w-[4px] h-1/2'
                  )}
                />
              </div>
            )
          ) : (
            <div
              className={cn(
                'absolute h-full w-full',
                'rounded-[min(20px,12px)]',
                'transition-transform duration-200 ease-out',
                pressed && 'transition-none',
                showHandle && 'after:block',
                !showHandle && 'after:hidden',
                'after:absolute after:bg-white after:rounded-[4px]',
                'after:content-[""]',
                vertical
                  ? cn(
                      'after:left-0 after:right-0 after:mx-auto after:w-1/2 after:h-[4px]',
                      mode === 'end'
                        ? 'after:bottom-[5px]'
                        : 'after:top-[5px]'
                    )
                  : cn(
                      'after:top-0 after:bottom-0 after:my-auto after:h-1/2 after:w-[4px]',
                      mode === 'end'
                        ? 'after:left-[5px]'
                        : 'after:right-[5px]'
                    )
              )}
              style={{
                backgroundColor: 'var(--slider-color)',
                transform: vertical
                  ? mode === 'end'
                    ? `translate3d(0, calc((0 - var(--slider-value)) * ${showHandle ? 'calc(100% - 14px)' : '100%'}), 0)`
                    : `translate3d(0, calc((1 - var(--slider-value)) * ${showHandle ? 'calc(100% - 14px)' : '100%'}), 0)`
                  : mode === 'end'
                    ? `translate3d(calc(var(--slider-value) * ${showHandle ? 'calc(100% - 14px)' : '100%'}), 0, 0)`
                    : `translate3d(calc((var(--slider-value) - 1) * ${showHandle ? 'calc(100% - 14px)' : '100%'}), 0, 0)`,
              }}
            />
          )}
        </div>

        {tooltipMode !== 'never' && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none select-none absolute',
              'whitespace-nowrap',
              'bg-white/90 backdrop-blur-sm text-[var(--color-text-primary)]',
              'text-sm font-medium rounded-xl px-2 py-1',
              'shadow-[0_4px_20px_rgba(97,131,252,0.15)]',
              'opacity-0 transition-opacity duration-200',
              isTooltipVisible && 'opacity-100',
              pressed && 'transition-opacity',
              resolvedTooltipPosition === 'top' &&
                'bottom-full mb-2 left-1/2 -translate-x-1/2',
              resolvedTooltipPosition === 'bottom' &&
                'top-full mt-2 left-1/2 -translate-x-1/2',
              resolvedTooltipPosition === 'left' &&
                'right-full mr-2 top-1/2 -translate-y-1/2',
              resolvedTooltipPosition === 'right' &&
                'left-full ml-2 top-1/2 -translate-y-1/2'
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

ControlSlider.displayName = 'ControlSlider';

export default ControlSlider;

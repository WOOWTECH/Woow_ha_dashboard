"use client";

import React, { useState, useCallback } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { cn } from "@/lib/utils/cn";
import { Loader2 } from "lucide-react";

interface InputControlsProps {
  entity: HassEntity;
}

/**
 * Controls for number and input_number entities
 */
export function NumberControls({ entity }: InputControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);
  const [localValue, setLocalValue] = useState<number | null>(null);

  const domain = entity.entity_id.split(".")[0];
  const min = (entity.attributes.min as number) ?? 0;
  const max = (entity.attributes.max as number) ?? 100;
  const step = (entity.attributes.step as number) ?? 1;
  const mode = entity.attributes.mode as string;
  const unit = entity.attributes.unit_of_measurement as string | undefined;
  const currentValue = localValue ?? (parseFloat(entity.state) || min);

  // Calculate percentage for slider fill
  const percentage = ((currentValue - min) / (max - min)) * 100;

  const handleChange = useCallback(async (value: number) => {
    // Clamp value to valid range
    const clampedValue = Math.min(max, Math.max(min, value));
    setLocalValue(clampedValue);
    setIsUpdating(true);
    try {
      // Use appropriate service based on domain
      const serviceDomain = domain === "number" ? "number" : "input_number";
      await callService(serviceDomain, "set_value", { value: clampedValue }, { entity_id: entity.entity_id });
    } catch (error) {
      console.error("Failed to set number value:", error);
    } finally {
      setTimeout(() => {
        setIsUpdating(false);
        setLocalValue(null);
      }, 300);
    }
  }, [callService, entity.entity_id, domain, min, max]);

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">Value</span>
        <div className="flex items-center gap-2">
          {isUpdating && <Loader2 className="w-4 h-4 animate-spin text-accent" />}
          <span className="text-lg font-semibold text-text-primary">
            {currentValue}{unit ? ` ${unit}` : ""}
          </span>
        </div>
      </div>

      {mode === "box" ? (
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleChange(currentValue - step)}
            disabled={isUpdating || currentValue <= min}
            className="w-10 h-10 rounded-xl bg-white/50 dark:bg-gray-800/50 border border-transparent
                       flex items-center justify-center text-lg font-bold
                       hover:bg-white/70 dark:hover:bg-gray-700/50 transition-colors
                       disabled:opacity-30 disabled:cursor-not-allowed"
          >
            −
          </button>
          <input
            type="number"
            value={currentValue}
            min={min}
            max={max}
            step={step}
            onChange={(e) => handleChange(parseFloat(e.target.value) || min)}
            disabled={isUpdating}
            className="flex-1 px-4 py-3 rounded-xl bg-white/50 dark:bg-gray-800/50
                       border border-transparent dark:border-transparent
                       text-text-primary text-center text-lg font-medium
                       focus:outline-none focus:ring-1 focus:ring-accent/50/50"
          />
          <button
            onClick={() => handleChange(currentValue + step)}
            disabled={isUpdating || currentValue >= max}
            className="w-10 h-10 rounded-xl bg-white/50 dark:bg-gray-800/50 border border-transparent
                       flex items-center justify-center text-lg font-bold
                       hover:bg-white/70 dark:hover:bg-gray-700/50 transition-colors
                       disabled:opacity-30 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
      ) : (
        <div className="relative">
          {/* Custom styled slider track */}
          <div className="relative h-12 rounded-2xl bg-white/50 dark:bg-gray-800/50 border border-transparent overflow-hidden">
            {/* Fill */}
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-accent/80 to-accent rounded-2xl transition-all duration-150"
              style={{ width: `${percentage}%` }}
            />
            {/* Native range input overlay */}
            <input
              type="range"
              value={currentValue}
              min={min}
              max={max}
              step={step}
              onChange={(e) => handleChange(parseFloat(e.target.value))}
              disabled={isUpdating}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
            {/* Thumb indicator */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-6 h-8 bg-white dark:bg-gray-300 rounded-lg shadow-lg border border-transparent dark:border-transparent
                         transition-all duration-150 pointer-events-none"
              style={{ left: `calc(${percentage}% - 12px)` }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-between text-xs text-text-secondary">
        <span>{min}{unit ? ` ${unit}` : ""}</span>
        <span>{max}{unit ? ` ${unit}` : ""}</span>
      </div>
    </div>
  );
}

/**
 * Controls for select and input_select entities
 */
export function SelectControls({ entity }: InputControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const domain = entity.entity_id.split(".")[0];
  const options = (entity.attributes.options as string[]) || [];
  const currentValue = entity.state;

  const handleChange = useCallback(async (option: string) => {
    if (!option || option === currentValue) return;
    setIsUpdating(true);
    try {
      // Use appropriate service based on domain
      const serviceDomain = domain === "select" ? "select" : "input_select";
      await callService(serviceDomain, "select_option", { option }, { entity_id: entity.entity_id });
    } catch (error) {
      console.error("Failed to set select option:", error);
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id, domain, currentValue]);

  // If no options available, show message
  if (options.length === 0) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-text-secondary">Current Value</span>
          <span className="text-sm font-medium text-text-primary">{currentValue}</span>
        </div>
        <p className="text-xs text-text-secondary italic">No options available</p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">Selected Option</span>
        {isUpdating && <Loader2 className="w-4 h-4 animate-spin text-accent" />}
      </div>

      {/* Option buttons for better mobile UX */}
      <div className="flex flex-col gap-2">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => handleChange(option)}
            disabled={isUpdating}
            className={cn(
              "w-full px-4 py-3 rounded-xl text-left transition-all",
              "border flex items-center justify-between",
              option === currentValue
                ? "bg-accent/10 border-accent/30 text-accent font-medium"
                : "bg-white/50 dark:bg-gray-800/50 border-transparent dark:border-transparent text-text-primary hover:bg-white/70 dark:hover:bg-gray-700/50"
            )}
          >
            <span>{option}</span>
            {option === currentValue && (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Controls for input_text entities
 */
export function InputTextControls({ entity }: InputControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);
  const [localValue, setLocalValue] = useState<string | null>(null);

  const minLength = (entity.attributes.min as number) ?? 0;
  const maxLength = (entity.attributes.max as number) ?? 255;
  const mode = entity.attributes.mode as string;
  const pattern = entity.attributes.pattern as string | undefined;
  const currentValue = localValue ?? entity.state;

  const handleSubmit = useCallback(async () => {
    if (localValue === null || localValue === entity.state) return;

    setIsUpdating(true);
    try {
      await callService("input_text", "set_value", { value: localValue }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => {
        setIsUpdating(false);
        setLocalValue(null);
      }, 300);
    }
  }, [callService, entity.entity_id, entity.state, localValue]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className={cn("space-y-3", isUpdating && "opacity-70")}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">Text Value</span>
        {isUpdating && <Loader2 className="w-4 h-4 animate-spin text-accent" />}
      </div>

      <div className="flex gap-2">
        <input
          type={mode === "password" ? "password" : "text"}
          value={currentValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={handleSubmit}
          onKeyDown={handleKeyDown}
          minLength={minLength}
          maxLength={maxLength}
          pattern={pattern}
          disabled={isUpdating}
          className="flex-1 px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                     text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
        />
        <button
          onClick={handleSubmit}
          disabled={isUpdating || localValue === null || localValue === entity.state}
          className="px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/80
                     transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Set
        </button>
      </div>

      {maxLength > 0 && (
        <p className="text-xs text-text-secondary text-right">
          {currentValue.length} / {maxLength}
        </p>
      )}
    </div>
  );
}

/**
 * Controls for input_datetime entities
 */
export function InputDatetimeControls({ entity }: InputControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const hasDate = entity.attributes.has_date as boolean;
  const hasTime = entity.attributes.has_time as boolean;

  // Parse current value
  const currentDate = entity.attributes.date as string | undefined;
  const currentTime = entity.attributes.time as string | undefined;
  const timestamp = entity.attributes.timestamp as number | undefined;

  const handleDateChange = useCallback(async (date: string) => {
    setIsUpdating(true);
    try {
      await callService("input_datetime", "set_datetime", { date }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  const handleTimeChange = useCallback(async (time: string) => {
    setIsUpdating(true);
    try {
      await callService("input_datetime", "set_datetime", { time }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  const handleDatetimeChange = useCallback(async (datetime: string) => {
    setIsUpdating(true);
    try {
      await callService("input_datetime", "set_datetime", { datetime }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  return (
    <div className={cn("space-y-3", isUpdating && "opacity-70")}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">
          {hasDate && hasTime ? "Date & Time" : hasDate ? "Date" : "Time"}
        </span>
        {isUpdating && <Loader2 className="w-4 h-4 animate-spin text-accent" />}
      </div>

      {hasDate && hasTime ? (
        <input
          type="datetime-local"
          value={currentDate && currentTime ? `${currentDate}T${currentTime}` : ""}
          onChange={(e) => handleDatetimeChange(e.target.value)}
          disabled={isUpdating}
          className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                     text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
        />
      ) : hasDate ? (
        <input
          type="date"
          value={currentDate || ""}
          onChange={(e) => handleDateChange(e.target.value)}
          disabled={isUpdating}
          className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                     text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
        />
      ) : hasTime ? (
        <input
          type="time"
          value={currentTime || ""}
          onChange={(e) => handleTimeChange(e.target.value)}
          disabled={isUpdating}
          className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                     text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
        />
      ) : null}

      {timestamp !== undefined && (
        <p className="text-xs text-text-secondary">
          Timestamp: {new Date(timestamp * 1000).toLocaleString()}
        </p>
      )}
    </div>
  );
}

/**
 * Controls for input_button entities
 */
export function InputButtonControls({ entity }: InputControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const handlePress = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("input_button", "press", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  }, [callService, entity.entity_id]);

  const lastPressed = entity.state !== "unknown" ? entity.state : null;

  return (
    <div className={cn("space-y-3", isUpdating && "opacity-70")}>
      <button
        onClick={handlePress}
        disabled={isUpdating}
        className="w-full py-3 rounded-lg bg-accent text-white font-medium
                   hover:bg-accent/80 transition-colors disabled:opacity-50
                   flex items-center justify-center gap-2"
      >
        {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
        Press
      </button>

      {lastPressed && (
        <p className="text-xs text-text-secondary text-center">
          Last pressed: {new Date(lastPressed).toLocaleString()}
        </p>
      )}
    </div>
  );
}

/**
 * Controls for button domain entities (different from input_button)
 */
export function ButtonControls({ entity }: InputControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const handlePress = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("button", "press", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  }, [callService, entity.entity_id]);

  return (
    <div className={cn("space-y-3", isUpdating && "opacity-70")}>
      <button
        onClick={handlePress}
        disabled={isUpdating}
        className="w-full py-3 rounded-lg bg-accent text-white font-medium
                   hover:bg-accent/80 transition-colors disabled:opacity-50
                   flex items-center justify-center gap-2"
      >
        {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
        Press
      </button>
    </div>
  );
}

// Backwards compatible aliases
export const InputNumberControls = NumberControls;
export const InputSelectControls = SelectControls;

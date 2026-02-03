"use client";

import React, { useState, useCallback } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { cn } from "@/lib/utils/cn";
import { Plus, Minus, RotateCcw, Loader2 } from "lucide-react";

interface CounterControlsProps {
  entity: HassEntity;
}

export function CounterControls({ entity }: CounterControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const value = parseInt(entity.state, 10) || 0;
  const step = (entity.attributes.step as number) ?? 1;
  const minimum = entity.attributes.minimum as number | undefined;
  const maximum = entity.attributes.maximum as number | undefined;
  const initial = entity.attributes.initial as number | undefined;

  const canDecrement = minimum === undefined || value > minimum;
  const canIncrement = maximum === undefined || value < maximum;

  const handleIncrement = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("counter", "increment", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 200);
    }
  }, [callService, entity.entity_id]);

  const handleDecrement = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("counter", "decrement", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 200);
    }
  }, [callService, entity.entity_id]);

  const handleReset = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("counter", "reset", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  const handleSetValue = useCallback(async (newValue: number) => {
    setIsUpdating(true);
    try {
      await callService("counter", "set_value", { value: newValue }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Counter Display */}
      <div className="text-center">
        <div className="text-5xl font-bold text-text-primary mb-2">
          {value}
        </div>
        {step !== 1 && (
          <p className="text-xs text-text-secondary">Step: {step}</p>
        )}
      </div>

      {/* Increment/Decrement Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={handleDecrement}
          disabled={isUpdating || !canDecrement}
          className="w-14 h-14 rounded-full bg-bg-primary text-text-primary
                     hover:bg-bg-primary/80 transition-colors disabled:opacity-50
                     flex items-center justify-center"
          title={`Decrement by ${step}`}
        >
          {isUpdating ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <Minus className="w-6 h-6" />
          )}
        </button>

        <button
          onClick={handleIncrement}
          disabled={isUpdating || !canIncrement}
          className="w-14 h-14 rounded-full bg-accent text-white
                     hover:bg-accent/80 transition-colors disabled:opacity-50
                     flex items-center justify-center"
          title={`Increment by ${step}`}
        >
          {isUpdating ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <Plus className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Range info */}
      {(minimum !== undefined || maximum !== undefined) && (
        <div className="flex justify-between text-xs text-text-secondary px-2">
          <span>{minimum !== undefined ? `Min: ${minimum}` : ""}</span>
          <span>{maximum !== undefined ? `Max: ${maximum}` : ""}</span>
        </div>
      )}

      {/* Reset and Set Value */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleReset}
          disabled={isUpdating}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg
                     bg-bg-primary text-text-secondary hover:bg-bg-primary/80
                     transition-colors disabled:opacity-50"
        >
          <RotateCcw className="w-4 h-4" />
          Reset{initial !== undefined ? ` to ${initial}` : ""}
        </button>
      </div>

      {/* Quick set value input */}
      <div className="flex items-center gap-2">
        <input
          type="number"
          placeholder="Set value..."
          min={minimum}
          max={maximum}
          step={step}
          disabled={isUpdating}
          className="flex-1 px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                     text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50
                     text-sm"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const input = e.target as HTMLInputElement;
              const newValue = parseInt(input.value, 10);
              if (!isNaN(newValue)) {
                handleSetValue(newValue);
                input.value = "";
              }
            }
          }}
        />
      </div>
    </div>
  );
}

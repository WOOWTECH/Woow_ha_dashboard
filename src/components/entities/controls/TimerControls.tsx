"use client";

import React, { useState, useCallback, useEffect } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { cn } from "@/lib/utils/cn";
import { Play, Pause, Square, RotateCcw, Loader2 } from "lucide-react";

interface TimerControlsProps {
  entity: HassEntity;
}

export function TimerControls({ entity }: TimerControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);
  const [displayTime, setDisplayTime] = useState("");

  const state = entity.state; // idle, active, paused
  const duration = entity.attributes.duration as string | undefined;
  const remaining = entity.attributes.remaining as string | undefined;
  const finishesAt = entity.attributes.finishes_at as string | undefined;

  // Update display time every second when active
  useEffect(() => {
    if (state === "active" && finishesAt) {
      const updateRemaining = () => {
        const finish = new Date(finishesAt).getTime();
        const now = Date.now();
        const diff = Math.max(0, finish - now);

        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);

        if (hours > 0) {
          setDisplayTime(`${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`);
        } else {
          setDisplayTime(`${minutes}:${String(seconds).padStart(2, "0")}`);
        }
      };

      updateRemaining();
      const interval = setInterval(updateRemaining, 1000);
      return () => clearInterval(interval);
    } else if (state === "paused" && remaining) {
      setDisplayTime(remaining);
    } else if (state === "idle" && duration) {
      setDisplayTime(duration);
    } else {
      setDisplayTime("0:00");
    }
  }, [state, finishesAt, remaining, duration]);

  const handleStart = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("timer", "start", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  const handlePause = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("timer", "pause", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  const handleCancel = useCallback(async () => {
    setIsUpdating(true);
    try {
      await callService("timer", "cancel", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  const handleRestart = useCallback(async () => {
    setIsUpdating(true);
    try {
      // Cancel and then start to restart
      await callService("timer", "cancel", {}, { entity_id: entity.entity_id });
      await callService("timer", "start", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  }, [callService, entity.entity_id]);

  const getStateLabel = () => {
    switch (state) {
      case "active": return "Running";
      case "paused": return "Paused";
      case "idle": return "Idle";
      default: return state;
    }
  };

  const getStateColor = () => {
    switch (state) {
      case "active": return "text-green-500";
      case "paused": return "text-yellow-500";
      default: return "text-text-secondary";
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Timer Display */}
      <div className="text-center">
        <div className="text-4xl font-mono font-bold text-text-primary mb-1">
          {displayTime}
        </div>
        <div className={cn("text-sm font-medium", getStateColor())}>
          {getStateLabel()}
        </div>
      </div>

      {/* Duration info */}
      {duration && (
        <p className="text-xs text-text-secondary text-center">
          Duration: {duration}
        </p>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        {state === "idle" && (
          <button
            onClick={handleStart}
            disabled={isUpdating}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white
                       hover:bg-accent/80 transition-colors disabled:opacity-50"
          >
            {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Start
          </button>
        )}

        {state === "active" && (
          <>
            <button
              onClick={handlePause}
              disabled={isUpdating}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500 text-white
                         hover:bg-yellow-500/80 transition-colors disabled:opacity-50"
            >
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Pause className="w-4 h-4" />}
              Pause
            </button>
            <button
              onClick={handleCancel}
              disabled={isUpdating}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 text-white
                         hover:bg-red-500/80 transition-colors disabled:opacity-50"
            >
              <Square className="w-4 h-4" />
              Cancel
            </button>
          </>
        )}

        {state === "paused" && (
          <>
            <button
              onClick={handleStart}
              disabled={isUpdating}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white
                         hover:bg-accent/80 transition-colors disabled:opacity-50"
            >
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              Resume
            </button>
            <button
              onClick={handleCancel}
              disabled={isUpdating}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 text-white
                         hover:bg-red-500/80 transition-colors disabled:opacity-50"
            >
              <Square className="w-4 h-4" />
              Cancel
            </button>
          </>
        )}

        {(state === "active" || state === "paused") && (
          <button
            onClick={handleRestart}
            disabled={isUpdating}
            className="p-2 rounded-lg bg-bg-primary text-text-secondary
                       hover:bg-bg-primary/80 transition-colors disabled:opacity-50"
            title="Restart"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

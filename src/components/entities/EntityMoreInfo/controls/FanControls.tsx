"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Slider, Button } from "@/components/ui";
import { FanFeatures, hasFeature } from "@/lib/ha/features";
import { Power, Wind, RotateCw, ArrowRight, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface FanControlsProps {
  entity: HassEntity;
  features: number;
}

export function FanControls({ entity, features }: FanControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const isOn = entity.state === "on";
  const percentage = entity.attributes.percentage as number | undefined;
  const oscillating = entity.attributes.oscillating as boolean | undefined;
  const direction = entity.attributes.direction as string | undefined;
  const presetModes = entity.attributes.preset_modes as string[] | undefined;
  const presetMode = entity.attributes.preset_mode as string | undefined;

  const canSetSpeed = hasFeature(features, FanFeatures.SET_SPEED);
  const canOscillate = hasFeature(features, FanFeatures.OSCILLATE);
  const canSetDirection = hasFeature(features, FanFeatures.DIRECTION);
  const canPresetMode = hasFeature(features, FanFeatures.PRESET_MODE);

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await callService("fan", "toggle", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSpeedChange = async (value: number) => {
    setIsUpdating(true);
    try {
      await callService(
        "fan",
        "set_percentage",
        { percentage: value },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleOscillateToggle = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "fan",
        "oscillate",
        { oscillating: !oscillating },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleDirectionToggle = async () => {
    const newDirection = direction === "forward" ? "reverse" : "forward";
    setIsUpdating(true);
    try {
      await callService(
        "fan",
        "set_direction",
        { direction: newDirection },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handlePresetModeSelect = async (mode: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "fan",
        "set_preset_mode",
        { preset_mode: mode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Power Toggle */}
      <div className="flex justify-center">
        <Button
          variant={isOn ? "primary" : "secondary"}
          onClick={handleToggle}
          disabled={isUpdating}
          className="w-full max-w-xs py-4"
        >
          <Power className="w-5 h-5 mr-2" />
          {isOn ? "Turn Off" : "Turn On"}
        </Button>
      </div>

      {/* Speed Slider */}
      {canSetSpeed && isOn && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary flex items-center gap-1">
              <Wind className="w-4 h-4" />
              Speed
            </span>
            <span className="text-text-primary">{percentage ?? 0}%</span>
          </div>
          <Slider
            value={percentage ?? 0}
            onChange={() => {}}
            onChangeEnd={handleSpeedChange}
            disabled={isUpdating}
          />
        </div>
      )}

      {/* Oscillate & Direction */}
      {isOn && (canOscillate || canSetDirection) && (
        <div className="flex items-center justify-center gap-2">
          {canOscillate && (
            <Button
              variant={oscillating ? "primary" : "secondary"}
              size="sm"
              onClick={handleOscillateToggle}
              disabled={isUpdating}
            >
              <RotateCw className={cn("w-4 h-4 mr-1", oscillating && "animate-spin")} />
              Oscillate
            </Button>
          )}
          {canSetDirection && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDirectionToggle}
              disabled={isUpdating}
            >
              {direction === "forward" ? (
                <ArrowRight className="w-4 h-4 mr-1" />
              ) : (
                <ArrowLeft className="w-4 h-4 mr-1" />
              )}
              {direction === "forward" ? "Forward" : "Reverse"}
            </Button>
          )}
        </div>
      )}

      {/* Preset Modes */}
      {canPresetMode && presetModes && presetModes.length > 0 && isOn && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Preset Mode</p>
          <div className="flex flex-wrap gap-2">
            {presetModes.map((mode) => (
              <Button
                key={mode}
                variant={presetMode === mode ? "primary" : "secondary"}
                size="sm"
                onClick={() => handlePresetModeSelect(mode)}
                disabled={isUpdating}
              >
                {mode.replace(/_/g, " ")}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Slider, Button } from "@/components/ui";
import { HumidifierFeatures, hasFeature } from "@/lib/ha/features";
import { Power, Droplets } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface HumidifierControlsProps {
  entity: HassEntity;
  features: number;
}

export function HumidifierControls({ entity, features }: HumidifierControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const isOn = entity.state === "on";
  const currentHumidity = entity.attributes.humidity as number | undefined;
  const targetHumidity = entity.attributes.target_humidity as number | undefined;
  const minHumidity = (entity.attributes.min_humidity as number) ?? 0;
  const maxHumidity = (entity.attributes.max_humidity as number) ?? 100;
  const currentMode = entity.attributes.mode as string | undefined;
  const availableModes = entity.attributes.available_modes as string[] | undefined;
  const action = entity.attributes.action as string | undefined;

  const canSetMode = hasFeature(features, HumidifierFeatures.MODES);

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "humidifier",
        isOn ? "turn_off" : "turn_on",
        {},
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleHumidityChange = async (value: number) => {
    setIsUpdating(true);
    try {
      await callService(
        "humidifier",
        "set_humidity",
        { humidity: value },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleModeChange = async (mode: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "humidifier",
        "set_mode",
        { mode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Status Display */}
      <div className="flex items-center justify-between p-4 rounded-lg bg-bg-primary">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "p-2 rounded-full",
              isOn ? "bg-blue-500/20" : "bg-bg-secondary"
            )}
          >
            <Droplets
              className={cn(
                "w-6 h-6",
                isOn ? "text-blue-500" : "text-text-secondary"
              )}
            />
          </div>
          <div>
            <p className="font-medium text-text-primary capitalize">
              {isOn ? (action || "On") : "Off"}
            </p>
            {currentHumidity !== undefined && (
              <p className="text-sm text-text-secondary">
                Current: {currentHumidity}%
              </p>
            )}
          </div>
        </div>
        <Button
          variant={isOn ? "primary" : "secondary"}
          onClick={handleToggle}
          disabled={isUpdating}
        >
          <Power className="w-4 h-4 mr-1" />
          {isOn ? "On" : "Off"}
        </Button>
      </div>

      {/* Target Humidity Slider */}
      {isOn && targetHumidity !== undefined && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary flex items-center gap-1">
              <Droplets className="w-4 h-4" />
              Target Humidity
            </span>
            <span className="text-text-primary font-medium">{targetHumidity}%</span>
          </div>
          <Slider
            value={targetHumidity}
            min={minHumidity}
            max={maxHumidity}
            onChange={() => {}}
            onChangeEnd={handleHumidityChange}
            disabled={isUpdating}
          />
          <div className="flex justify-between text-xs text-text-secondary">
            <span>{minHumidity}%</span>
            <span>{maxHumidity}%</span>
          </div>
        </div>
      )}

      {/* Mode Selection */}
      {canSetMode && availableModes && availableModes.length > 0 && isOn && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Mode</p>
          <div className="flex flex-wrap gap-2">
            {availableModes.map((mode) => (
              <Button
                key={mode}
                variant={currentMode === mode ? "primary" : "secondary"}
                size="sm"
                onClick={() => handleModeChange(mode)}
                disabled={isUpdating}
              >
                {mode.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

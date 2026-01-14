"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Button, Slider } from "@/components/ui";
import { ChevronUp, ChevronDown, Flame, Snowflake, Wind, Power, Droplets } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ClimateControlsProps {
  entity: HassEntity;
}

// Climate feature flags (from Home Assistant)
const CLIMATE_FEATURES = {
  TARGET_TEMPERATURE: 1,
  TARGET_TEMPERATURE_RANGE: 2,
  TARGET_HUMIDITY: 4,
  FAN_MODE: 8,
  PRESET_MODE: 16,
  SWING_MODE: 32,
  AUX_HEAT: 64,
  TURN_OFF: 128,
  TURN_ON: 256,
};

const HVAC_MODE_ICONS: Record<string, React.ReactNode> = {
  heat: <Flame className="w-4 h-4" />,
  cool: <Snowflake className="w-4 h-4" />,
  heat_cool: <Wind className="w-4 h-4" />,
  auto: <Wind className="w-4 h-4" />,
  off: <Power className="w-4 h-4" />,
  fan_only: <Wind className="w-4 h-4" />,
  dry: <Wind className="w-4 h-4" />,
};

export function ClimateControls({ entity }: ClimateControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const currentTemp = entity.attributes.current_temperature as number | undefined;
  const targetTemp = entity.attributes.temperature as number | undefined;
  const hvacModes = entity.attributes.hvac_modes as string[] | undefined;
  const currentMode = entity.state;
  const unit = entity.attributes.unit_of_measurement || "°C";
  const supportedFeatures = (entity.attributes.supported_features as number) || 0;

  // Temperature range attributes (for heat_cool mode)
  const targetTempHigh = entity.attributes.target_temp_high as number | undefined;
  const targetTempLow = entity.attributes.target_temp_low as number | undefined;
  const minTemp = entity.attributes.min_temp as number | undefined;
  const maxTemp = entity.attributes.max_temp as number | undefined;
  const tempStep = (entity.attributes.target_temp_step as number) || 0.5;

  // Additional climate features
  const fanModes = entity.attributes.fan_modes as string[] | undefined;
  const currentFanMode = entity.attributes.fan_mode as string | undefined;
  const presetModes = entity.attributes.preset_modes as string[] | undefined;
  const currentPresetMode = entity.attributes.preset_mode as string | undefined;
  const swingModes = entity.attributes.swing_modes as string[] | undefined;
  const currentSwingMode = entity.attributes.swing_mode as string | undefined;
  const targetHumidity = entity.attributes.humidity as number | undefined;
  const currentHumidity = entity.attributes.current_humidity as number | undefined;
  const minHumidity = entity.attributes.min_humidity as number | undefined;
  const maxHumidity = entity.attributes.max_humidity as number | undefined;

  // Feature checks
  const supportsTargetTempRange = (supportedFeatures & CLIMATE_FEATURES.TARGET_TEMPERATURE_RANGE) !== 0;
  const supportsFanMode = (supportedFeatures & CLIMATE_FEATURES.FAN_MODE) !== 0;
  const supportsPresetMode = (supportedFeatures & CLIMATE_FEATURES.PRESET_MODE) !== 0;
  const supportsSwingMode = (supportedFeatures & CLIMATE_FEATURES.SWING_MODE) !== 0;
  const supportsTargetHumidity = (supportedFeatures & CLIMATE_FEATURES.TARGET_HUMIDITY) !== 0;

  // Check if we're in a mode that uses temperature range
  const isRangeMode = currentMode === "heat_cool" || currentMode === "auto";

  const handleSetTemperature = async (delta: number) => {
    if (targetTemp === undefined) return;
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_temperature",
        { temperature: targetTemp + delta },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSetTemperatureHigh = async (delta: number) => {
    if (targetTempHigh === undefined) return;
    const newTemp = targetTempHigh + delta;
    // Ensure high temp stays above low temp
    if (targetTempLow !== undefined && newTemp <= targetTempLow) return;
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_temperature",
        {
          target_temp_high: newTemp,
          target_temp_low: targetTempLow,
        },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSetTemperatureLow = async (delta: number) => {
    if (targetTempLow === undefined) return;
    const newTemp = targetTempLow + delta;
    // Ensure low temp stays below high temp
    if (targetTempHigh !== undefined && newTemp >= targetTempHigh) return;
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_temperature",
        {
          target_temp_high: targetTempHigh,
          target_temp_low: newTemp,
        },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSetMode = async (mode: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_hvac_mode",
        { hvac_mode: mode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSetFanMode = async (fanMode: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_fan_mode",
        { fan_mode: fanMode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSetPresetMode = async (presetMode: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_preset_mode",
        { preset_mode: presetMode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSetSwingMode = async (swingMode: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_swing_mode",
        { swing_mode: swingMode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSetHumidity = async (humidity: number) => {
    setIsUpdating(true);
    try {
      await callService(
        "climate",
        "set_humidity",
        { humidity },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Temperature Display */}
      <div className="p-4 rounded-lg bg-bg-secondary">
        <div className="flex items-center justify-between">
          {/* Current Temperature */}
          <div className="text-center">
            <p className="text-xs text-text-secondary mb-1">Current</p>
            <p className="text-2xl font-bold text-text-primary">
              {currentTemp !== undefined ? `${currentTemp}${unit}` : "—"}
            </p>
          </div>

          {/* Single Temperature Controls (for heat, cool, etc.) */}
          {targetTemp !== undefined && currentMode !== "off" && !isRangeMode && (
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSetTemperature(-tempStep)}
                disabled={isUpdating}
              >
                <ChevronDown className="w-5 h-5" />
              </Button>
              <div className="text-center min-w-[80px]">
                <p className="text-xs text-text-secondary mb-1">Target</p>
                <p className="text-xl font-semibold text-accent">
                  {targetTemp}{unit}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSetTemperature(tempStep)}
                disabled={isUpdating}
              >
                <ChevronUp className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>

        {/* Temperature Range Controls (for heat_cool / auto mode) */}
        {supportsTargetTempRange && isRangeMode && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-around gap-4">
              {/* Low Temperature (Heating) */}
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSetTemperatureLow(-tempStep)}
                  disabled={isUpdating}
                >
                  <ChevronDown className="w-4 h-4" />
                </Button>
                <div className="text-center min-w-[60px]">
                  <p className="text-xs text-text-secondary mb-1">Heat to</p>
                  <p className="text-lg font-semibold text-orange-500">
                    {targetTempLow !== undefined ? `${targetTempLow}${unit}` : "—"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSetTemperatureLow(tempStep)}
                  disabled={isUpdating}
                >
                  <ChevronUp className="w-4 h-4" />
                </Button>
              </div>

              {/* High Temperature (Cooling) */}
              <div className="flex items-center gap-2">
                <Snowflake className="w-4 h-4 text-blue-500" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSetTemperatureHigh(-tempStep)}
                  disabled={isUpdating}
                >
                  <ChevronDown className="w-4 h-4" />
                </Button>
                <div className="text-center min-w-[60px]">
                  <p className="text-xs text-text-secondary mb-1">Cool to</p>
                  <p className="text-lg font-semibold text-blue-500">
                    {targetTempHigh !== undefined ? `${targetTempHigh}${unit}` : "—"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSetTemperatureHigh(tempStep)}
                  disabled={isUpdating}
                >
                  <ChevronUp className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* HVAC Mode Selection */}
      {hvacModes && hvacModes.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Mode</p>
          <div className="flex flex-wrap gap-2">
            {hvacModes.map((mode) => (
              <Button
                key={mode}
                variant={currentMode === mode ? "primary" : "secondary"}
                size="sm"
                onClick={() => handleSetMode(mode)}
                disabled={isUpdating}
              >
                {HVAC_MODE_ICONS[mode] || <Power className="w-4 h-4" />}
                <span className="ml-1 capitalize">{mode.replace("_", " ")}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Fan Mode Selection */}
      {supportsFanMode && fanModes && fanModes.length > 0 && currentMode !== "off" && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Fan Mode</p>
          <select
            value={currentFanMode || ""}
            onChange={(e) => handleSetFanMode(e.target.value)}
            disabled={isUpdating}
            className="w-full px-3 py-2 rounded-lg border border-border bg-bg-secondary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            {fanModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode.charAt(0).toUpperCase() + mode.slice(1).replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Preset Mode Selection */}
      {supportsPresetMode && presetModes && presetModes.length > 0 && currentMode !== "off" && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Preset</p>
          <div className="flex flex-wrap gap-2">
            {presetModes.map((preset) => (
              <Button
                key={preset}
                variant={currentPresetMode === preset ? "primary" : "secondary"}
                size="sm"
                onClick={() => handleSetPresetMode(preset)}
                disabled={isUpdating}
              >
                {preset.charAt(0).toUpperCase() + preset.slice(1).replace("_", " ")}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Swing Mode Selection */}
      {supportsSwingMode && swingModes && swingModes.length > 0 && currentMode !== "off" && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Swing Mode</p>
          <select
            value={currentSwingMode || ""}
            onChange={(e) => handleSetSwingMode(e.target.value)}
            disabled={isUpdating}
            className="w-full px-3 py-2 rounded-lg border border-border bg-bg-secondary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            {swingModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode.charAt(0).toUpperCase() + mode.slice(1).replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Humidity Control */}
      {supportsTargetHumidity && currentMode !== "off" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-text-secondary" />
              <span className="text-sm text-text-secondary">Humidity</span>
            </div>
            <span className="text-sm font-medium text-text-primary">
              {targetHumidity !== undefined ? `${targetHumidity}%` : "—"}
              {currentHumidity !== undefined && (
                <span className="text-text-secondary ml-2">(Current: {currentHumidity}%)</span>
              )}
            </span>
          </div>
          {minHumidity !== undefined && maxHumidity !== undefined && targetHumidity !== undefined && (
            <Slider
              value={targetHumidity}
              min={minHumidity}
              max={maxHumidity}
              onChange={() => {}}
              onChangeEnd={handleSetHumidity}
              disabled={isUpdating}
            />
          )}
        </div>
      )}
    </div>
  );
}

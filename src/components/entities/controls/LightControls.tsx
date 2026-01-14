"use client";

import React, { useState, useCallback } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Slider, Button } from "@/components/ui";
import { Power, Sun, Thermometer, Palette, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/cn";

// Light feature flags from Home Assistant
const LIGHT_FEATURES = {
  BRIGHTNESS: 1,
  COLOR_TEMP: 2,
  EFFECT: 4,
  FLASH: 8,
  COLOR: 16,
  TRANSITION: 32,
  WHITE_VALUE: 128,
} as const;

interface LightControlsProps {
  entity: HassEntity;
}

export function LightControls({ entity }: LightControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);
  const [colorMode, setColorMode] = useState<"temp" | "color">("temp");

  const isOn = entity.state === "on";
  const brightness = entity.attributes.brightness as number | undefined;
  const colorTemp = entity.attributes.color_temp as number | undefined;
  const minMireds = entity.attributes.min_mireds as number | undefined;
  const maxMireds = entity.attributes.max_mireds as number | undefined;
  const supportedFeatures = (entity.attributes.supported_features as number) || 0;

  // Color attributes
  const rgbColor = entity.attributes.rgb_color as [number, number, number] | undefined;
  const hsColor = entity.attributes.hs_color as [number, number] | undefined;
  const effectList = entity.attributes.effect_list as string[] | undefined;
  const currentEffect = entity.attributes.effect as string | undefined;
  const supportedColorModes = entity.attributes.supported_color_modes as string[] | undefined;

  // Feature flags
  const supportsBrightness = (supportedFeatures & LIGHT_FEATURES.BRIGHTNESS) !== 0 ||
    supportedColorModes?.some(m => m !== "onoff");
  const supportsColorTemp = (supportedFeatures & LIGHT_FEATURES.COLOR_TEMP) !== 0 ||
    supportedColorModes?.includes("color_temp");
  const supportsColor = (supportedFeatures & LIGHT_FEATURES.COLOR) !== 0 ||
    supportedColorModes?.some(m => ["rgb", "rgbw", "rgbww", "hs", "xy"].includes(m));
  const supportsEffect = (supportedFeatures & LIGHT_FEATURES.EFFECT) !== 0 ||
    (effectList && effectList.length > 0);

  const brightnessPercent = brightness ? Math.round((brightness / 255) * 100) : 0;
  // Prevent division by zero when minMireds === maxMireds
  const colorTempRange = (maxMireds ?? 0) - (minMireds ?? 0);
  const colorTempPercent = colorTemp && minMireds && maxMireds && colorTempRange > 0
    ? Math.round(((colorTemp - minMireds) / colorTempRange) * 100)
    : 50;

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await callService("light", isOn ? "turn_off" : "turn_on", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleBrightnessChange = async (value: number) => {
    setIsUpdating(true);
    try {
      const haBrightness = Math.round((value / 100) * 255);
      await callService("light", "turn_on", { brightness: haBrightness }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleColorTempChange = async (value: number) => {
    if (!minMireds || !maxMireds) return;
    setIsUpdating(true);
    try {
      const mireds = Math.round(minMireds + (value / 100) * (maxMireds - minMireds));
      await callService("light", "turn_on", { color_temp: mireds }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleHueChange = async (hue: number) => {
    setIsUpdating(true);
    try {
      const saturation = hsColor?.[1] ?? 100;
      await callService("light", "turn_on", { hs_color: [hue, saturation] }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSaturationChange = async (saturation: number) => {
    setIsUpdating(true);
    try {
      const hue = hsColor?.[0] ?? 0;
      await callService("light", "turn_on", { hs_color: [hue, saturation] }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleEffectChange = async (effect: string) => {
    setIsUpdating(true);
    try {
      await callService("light", "turn_on", { effect }, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  // Convert RGB to current display color
  const currentColorHex = rgbColor
    ? `#${rgbColor.map(c => c.toString(16).padStart(2, "0")).join("")}`
    : hsColor
    ? hslToHex(hsColor[0], hsColor[1], 50)
    : "#ffffff";

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Power Toggle */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">Power</span>
        <Button
          variant={isOn ? "primary" : "secondary"}
          size="sm"
          onClick={handleToggle}
          disabled={isUpdating}
        >
          <Power className="w-4 h-4 mr-2" />
          {isOn ? "On" : "Off"}
        </Button>
      </div>

      {/* Brightness Slider */}
      {supportsBrightness && isOn && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-text-secondary" />
              <span className="text-sm text-text-secondary">Brightness</span>
            </div>
            <span className="text-sm font-medium text-text-primary">{brightnessPercent}%</span>
          </div>
          <Slider
            value={brightnessPercent}
            onChange={() => {}}
            onChangeEnd={handleBrightnessChange}
            disabled={isUpdating}
          />
        </div>
      )}

      {/* Color Mode Toggle (when both color and color temp are supported) */}
      {supportsColor && supportsColorTemp && isOn && (
        <div className="flex items-center justify-center gap-2 p-1 bg-bg-primary rounded-lg">
          <button
            onClick={() => setColorMode("temp")}
            className={cn(
              "flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors",
              colorMode === "temp"
                ? "bg-bg-secondary text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <Thermometer className="w-4 h-4 inline mr-1" />
            Temperature
          </button>
          <button
            onClick={() => setColorMode("color")}
            className={cn(
              "flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors",
              colorMode === "color"
                ? "bg-bg-secondary text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <Palette className="w-4 h-4 inline mr-1" />
            Color
          </button>
        </div>
      )}

      {/* Color Temperature Slider */}
      {supportsColorTemp && isOn && minMireds && maxMireds && (colorMode === "temp" || !supportsColor) && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-text-secondary" />
              <span className="text-sm text-text-secondary">Color Temperature</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 h-2 rounded-full bg-gradient-to-r from-orange-400 via-white to-blue-400 opacity-30" />
            <Slider
              value={colorTempPercent}
              onChange={() => {}}
              onChangeEnd={handleColorTempChange}
              disabled={isUpdating}
            />
          </div>
          <div className="flex justify-between text-xs text-text-secondary">
            <span>Warm</span>
            <span>Cool</span>
          </div>
        </div>
      )}

      {/* Color Picker (Hue/Saturation) */}
      {supportsColor && isOn && (colorMode === "color" || !supportsColorTemp) && (
        <div className="space-y-4">
          {/* Color Preview */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full border-2 border-border shadow-inner"
              style={{ backgroundColor: currentColorHex }}
            />
            <div className="flex-1">
              <p className="text-sm text-text-secondary">Current Color</p>
              <p className="text-xs text-text-tertiary font-mono">{currentColorHex.toUpperCase()}</p>
            </div>
          </div>

          {/* Hue Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">Hue</span>
              <span className="text-sm text-text-primary">{Math.round(hsColor?.[0] ?? 0)}°</span>
            </div>
            <div className="relative">
              <div
                className="absolute inset-0 h-2 rounded-full"
                style={{
                  background: "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)"
                }}
              />
              <Slider
                value={(hsColor?.[0] ?? 0) / 3.6}
                onChange={() => {}}
                onChangeEnd={(pct) => handleHueChange(pct * 3.6)}
                disabled={isUpdating}
              />
            </div>
          </div>

          {/* Saturation Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">Saturation</span>
              <span className="text-sm text-text-primary">{Math.round(hsColor?.[1] ?? 100)}%</span>
            </div>
            <div className="relative">
              <div
                className="absolute inset-0 h-2 rounded-full"
                style={{
                  background: `linear-gradient(to right, #808080, hsl(${hsColor?.[0] ?? 0}, 100%, 50%))`
                }}
              />
              <Slider
                value={hsColor?.[1] ?? 100}
                onChange={() => {}}
                onChangeEnd={handleSaturationChange}
                disabled={isUpdating}
              />
            </div>
          </div>
        </div>
      )}

      {/* Effect Selector */}
      {supportsEffect && effectList && effectList.length > 0 && isOn && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-text-secondary" />
            <span className="text-sm text-text-secondary">Effect</span>
          </div>
          <select
            value={currentEffect || ""}
            onChange={(e) => handleEffectChange(e.target.value)}
            disabled={isUpdating}
            className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            <option value="">None</option>
            {effectList.map((effect) => (
              <option key={effect} value={effect}>
                {effect.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

// Helper function to convert HSL to hex
function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

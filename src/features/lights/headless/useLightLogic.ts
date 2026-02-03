import { useCallback } from "react";
import type { HassEntity } from "home-assistant-js-websocket";

export enum LightColorMode {
  UNKNOWN = "unknown",
  ONOFF = "onoff",
  BRIGHTNESS = "brightness",
  COLOR_TEMP = "color_temp",
  HS = "hs",
  XY = "xy",
  RGB = "rgb",
  RGBW = "rgbw",
  RGBWW = "rgbww",
  WHITE = "white",
}

export const LightEntityFeature = {
  EFFECT: 4,
  FLASH: 8,
  TRANSITION: 32,
};

// HA Core helper: check if light supports a specific color mode
function lightSupportsColorMode(entity: HassEntity, mode: LightColorMode): boolean {
  const modes = (entity.attributes.supported_color_modes || []) as string[];
  return modes.includes(mode);
}

// HA Core helper: check if entity supports a feature flag
function supportsFeature(entity: HassEntity, feature: number): boolean {
  return ((entity.attributes.supported_features || 0) & feature) !== 0;
}

interface UseLightLogicProps {
  entity: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string }
  ) => Promise<void>;
}

export function useLightLogic({ entity, callService }: UseLightLogicProps) {
  const attrs = entity.attributes;
  const isOn = entity.state === "on";
  const isUnavailable = entity.state === "unavailable";

  // Brightness: 0-255 raw, 0-100 percentage
  const brightnessRaw = attrs.brightness || 0;
  const brightnessPct = Math.round((brightnessRaw / 255) * 100);

  // Color temperature: Kelvin (modern) or Mireds (legacy)
  const minKelvin = attrs.min_color_temp_kelvin || 2000;
  const maxKelvin = attrs.max_color_temp_kelvin || 6500;
  const colorTempKelvin = attrs.color_temp_kelvin ||
    (attrs.color_temp ? Math.round(1000000 / attrs.color_temp) : undefined);

  // Mireds for legacy compatibility
  const minMireds = attrs.min_mireds || 153;
  const maxMireds = attrs.max_mireds || 500;
  const colorTempMireds = attrs.color_temp;

  // HS Color (Hue 0-360, Saturation 0-100)
  const hsColor = attrs.hs_color as [number, number] | undefined;

  // RGB Color
  const rgbColor = attrs.rgb_color as [number, number, number] | undefined;

  // Current color mode
  const colorMode = attrs.color_mode as LightColorMode | undefined;

  // Effects
  const effectList = (attrs.effect_list || []) as string[];
  const currentEffect = attrs.effect as string | undefined;

  // Feature detection - matches HA Core exactly
  const supportedColorModes = (attrs.supported_color_modes || []) as string[];

  const supportsBrightness = supportedColorModes.some(
    (m) => m !== LightColorMode.ONOFF
  );

  const supportsColorTemp = lightSupportsColorMode(entity, LightColorMode.COLOR_TEMP);

  const supportsColor = supportedColorModes.some((m) =>
    [LightColorMode.HS, LightColorMode.XY, LightColorMode.RGB, LightColorMode.RGBW, LightColorMode.RGBWW].includes(m as LightColorMode)
  );

  const supportsWhite = lightSupportsColorMode(entity, LightColorMode.WHITE);

  const supportsEffects = supportsFeature(entity, LightEntityFeature.EFFECT) && effectList.length > 0;

  const supportsTransition = supportsFeature(entity, LightEntityFeature.TRANSITION);

  // Actions - match HA Core service calls exactly
  const toggle = useCallback(() => {
    const service = isOn ? "turn_off" : "turn_on";
    callService("light", service, {}, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id, isOn]);

  const turnOn = useCallback(() => {
    callService("light", "turn_on", {}, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  const turnOff = useCallback(() => {
    callService("light", "turn_off", {}, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  const setBrightness = useCallback((pct: number) => {
    const val = Math.round((pct / 100) * 255);
    callService("light", "turn_on", { brightness: val }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  const setBrightnessRaw = useCallback((brightness: number) => {
    callService("light", "turn_on", { brightness }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  const setColorTemp = useCallback((kelvin: number) => {
    callService("light", "turn_on", { color_temp_kelvin: kelvin }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  const setColorTempMireds = useCallback((mireds: number) => {
    callService("light", "turn_on", { color_temp: mireds }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  const setRgb = useCallback((rgb: [number, number, number]) => {
    callService("light", "turn_on", { rgb_color: rgb }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  const setHsColor = useCallback((hs: [number, number]) => {
    callService("light", "turn_on", { hs_color: hs }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  // HA Core: white mode activation
  const setWhite = useCallback(() => {
    callService("light", "turn_on", { white: true }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id]);

  // HA Core: effect selection
  const setEffect = useCallback((effect: string) => {
    if (!effect || effect === currentEffect) return;
    callService("light", "turn_on", { effect }, { entity_id: entity.entity_id });
  }, [callService, entity.entity_id, currentEffect]);

  return {
    state: {
      isOn,
      isUnavailable,
      brightnessPct,
      brightnessRaw,
      colorTempKelvin,
      colorTempMireds,
      hsColor,
      rgbColor,
      colorMode,
      currentEffect,
      effectList,
      minKelvin,
      maxKelvin,
      minMireds,
      maxMireds,
    },
    supports: {
      brightness: supportsBrightness,
      colorTemp: supportsColorTemp,
      color: supportsColor,
      white: supportsWhite,
      effects: supportsEffects,
      transition: supportsTransition,
    },
    actions: {
      toggle,
      turnOn,
      turnOff,
      setBrightness,
      setBrightnessRaw,
      setColorTemp,
      setColorTempMireds,
      setRgb,
      setHsColor,
      setWhite,
      setEffect,
    },
  };
}

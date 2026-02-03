import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

export enum LightColorMode {
  UNKNOWN = 'unknown',
  ONOFF = 'onoff',
  BRIGHTNESS = 'brightness',
  COLOR_TEMP = 'color_temp',
  HS = 'hs',
  XY = 'xy',
  RGB = 'rgb',
  RGBW = 'rgbw',
  RGBWW = 'rgbww',
  WHITE = 'white',
}

export enum LightEntityFeature {
  EFFECT = 4,
  FLASH = 8,
  TRANSITION = 32,
}

export interface LightAttributes {
  brightness?: number;
  color_temp?: number;
  color_temp_kelvin?: number;
  min_mireds?: number;
  max_mireds?: number;
  min_color_temp_kelvin?: number;
  max_color_temp_kelvin?: number;
  rgb_color?: [number, number, number];
  rgbw_color?: [number, number, number, number];
  rgbww_color?: [number, number, number, number, number];
  hs_color?: [number, number];
  xy_color?: [number, number];
  effect?: string;
  effect_list?: string[];
  supported_color_modes?: LightColorMode[];
  color_mode?: LightColorMode;
  friendly_name?: string;
  supported_features?: number;
}

export interface UseLightControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseLightControlReturn {
  isOn: boolean;
  isUnavailable: boolean;
  brightness?: number;
  colorTemp?: number;
  minMireds?: number;
  maxMireds?: number;
  rgbColor?: [number, number, number];
  hsColor?: [number, number];
  effect?: string;
  effectList?: string[];
  supportsBrightness: boolean;
  supportsColorTemp: boolean;
  supportsColor: boolean;
  supportsEffects: boolean;
  supportsWhite: boolean;
  colorMode?: LightColorMode;
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  toggle: () => Promise<void>;
  setBrightness: (brightness: number) => Promise<void>;
  setColorTemp: (colorTemp: number) => Promise<void>;
  setRgbColor: (rgb: [number, number, number]) => Promise<void>;
  setHsColor: (hs: [number, number]) => Promise<void>;
  setEffect: (effect: string) => Promise<void>;
  setWhite: () => Promise<void>;
}

function supportsFeature(entity: HassEntity | undefined, feature: number): boolean {
  if (!entity?.attributes?.supported_features) return false;
  return (entity.attributes.supported_features & feature) !== 0;
}

function lightSupportsBrightness(entity: HassEntity | undefined): boolean {
  const attrs = entity?.attributes as LightAttributes | undefined;
  if (!attrs?.supported_color_modes) return false;
  return attrs.supported_color_modes.some(
    (mode) => mode !== LightColorMode.ONOFF
  );
}

function lightSupportsColorMode(entity: HassEntity | undefined, mode: LightColorMode): boolean {
  const attrs = entity?.attributes as LightAttributes | undefined;
  if (!attrs?.supported_color_modes) return false;
  return attrs.supported_color_modes.includes(mode);
}

function lightSupportsColor(entity: HassEntity | undefined): boolean {
  return (
    lightSupportsColorMode(entity, LightColorMode.HS) ||
    lightSupportsColorMode(entity, LightColorMode.XY) ||
    lightSupportsColorMode(entity, LightColorMode.RGB) ||
    lightSupportsColorMode(entity, LightColorMode.RGBW) ||
    lightSupportsColorMode(entity, LightColorMode.RGBWW)
  );
}

export function useLightControl({
  entity,
  callService,
}: UseLightControlOptions): UseLightControlReturn {
  const attrs = entity?.attributes as LightAttributes | undefined;

  const isOn = entity?.state === 'on';
  const isUnavailable = entity?.state === 'unavailable';

  const supportsBrightness = useMemo(
    () => lightSupportsBrightness(entity),
    [entity]
  );

  const supportsColorTemp = useMemo(
    () => lightSupportsColorMode(entity, LightColorMode.COLOR_TEMP),
    [entity]
  );

  const supportsColor = useMemo(
    () => lightSupportsColor(entity),
    [entity]
  );

  const supportsEffects = useMemo(
    () => supportsFeature(entity, LightEntityFeature.EFFECT),
    [entity]
  );

  const supportsWhite = useMemo(
    () => lightSupportsColorMode(entity, LightColorMode.WHITE),
    [entity]
  );

  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('light', 'turn_on', undefined, {
      entity_id: entity.entity_id,
    });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('light', 'turn_off', undefined, {
      entity_id: entity.entity_id,
    });
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    const service = isOn ? 'turn_off' : 'turn_on';
    await callService('light', service, undefined, {
      entity_id: entity.entity_id,
    });
  }, [entity, isOn, callService]);

  const setBrightness = useCallback(
    async (brightness: number) => {
      if (!entity) return;
      await callService(
        'light',
        'turn_on',
        { brightness },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setColorTemp = useCallback(
    async (colorTemp: number) => {
      if (!entity) return;
      await callService(
        'light',
        'turn_on',
        { color_temp: colorTemp },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setRgbColor = useCallback(
    async (rgb: [number, number, number]) => {
      if (!entity) return;
      await callService(
        'light',
        'turn_on',
        { rgb_color: rgb },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setHsColor = useCallback(
    async (hs: [number, number]) => {
      if (!entity) return;
      await callService(
        'light',
        'turn_on',
        { hs_color: hs },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setEffect = useCallback(
    async (effect: string) => {
      if (!entity) return;
      await callService(
        'light',
        'turn_on',
        { effect },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setWhite = useCallback(async () => {
    if (!entity) return;
    await callService(
      'light',
      'turn_on',
      { white: true },
      { entity_id: entity.entity_id }
    );
  }, [entity, callService]);

  return {
    isOn,
    isUnavailable,
    brightness: attrs?.brightness,
    colorTemp: attrs?.color_temp,
    minMireds: attrs?.min_mireds,
    maxMireds: attrs?.max_mireds,
    rgbColor: attrs?.rgb_color,
    hsColor: attrs?.hs_color,
    effect: attrs?.effect,
    effectList: attrs?.effect_list,
    supportsBrightness,
    supportsColorTemp,
    supportsColor,
    supportsEffects,
    supportsWhite,
    colorMode: attrs?.color_mode,
    turnOn,
    turnOff,
    toggle,
    setBrightness,
    setColorTemp,
    setRgbColor,
    setHsColor,
    setEffect,
    setWhite,
  };
}

export default useLightControl;

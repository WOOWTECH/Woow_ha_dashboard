'use client';

import { useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useBinarySensorDisplay - HA Core compatible binary sensor display hook
 *
 * Provides binary sensor display logic matching HA Core behavior.
 * Binary sensors are display-only entities with on/off states.
 */

// HA Core BinarySensorDeviceClass
export enum BinarySensorDeviceClass {
  BATTERY = 'battery',
  BATTERY_CHARGING = 'battery_charging',
  CO = 'carbon_monoxide',
  COLD = 'cold',
  CONNECTIVITY = 'connectivity',
  DOOR = 'door',
  GARAGE_DOOR = 'garage_door',
  GAS = 'gas',
  HEAT = 'heat',
  LIGHT = 'light',
  LOCK = 'lock',
  MOISTURE = 'moisture',
  MOTION = 'motion',
  MOVING = 'moving',
  OCCUPANCY = 'occupancy',
  OPENING = 'opening',
  PLUG = 'plug',
  POWER = 'power',
  PRESENCE = 'presence',
  PROBLEM = 'problem',
  RUNNING = 'running',
  SAFETY = 'safety',
  SMOKE = 'smoke',
  SOUND = 'sound',
  TAMPER = 'tamper',
  UPDATE = 'update',
  VIBRATION = 'vibration',
  WINDOW = 'window',
}

export interface BinarySensorAttributes {
  friendly_name?: string;
  device_class?: string;
  icon?: string;
}

export interface UseBinarySensorDisplayOptions {
  entity?: HassEntity;
}

// Configuration for each device class
export interface DeviceClassConfig {
  onLabel: string;
  offLabel: string;
  onColor: string;
  offColor: string;
  isNormallyOff: boolean; // true if "on" state indicates a problem/alert
}

// Device class configurations
export const DEVICE_CLASS_CONFIG: Record<string, DeviceClassConfig> = {
  [BinarySensorDeviceClass.BATTERY]: {
    onLabel: 'Low',
    offLabel: 'Normal',
    onColor: 'text-red-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.BATTERY_CHARGING]: {
    onLabel: 'Charging',
    offLabel: 'Not Charging',
    onColor: 'text-emerald-500',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.CO]: {
    onLabel: 'Detected',
    offLabel: 'Clear',
    onColor: 'text-red-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.COLD]: {
    onLabel: 'Cold',
    offLabel: 'Normal',
    onColor: 'text-sky-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.CONNECTIVITY]: {
    onLabel: 'Connected',
    offLabel: 'Disconnected',
    onColor: 'text-emerald-500',
    offColor: 'text-red-500',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.DOOR]: {
    onLabel: 'Open',
    offLabel: 'Closed',
    onColor: 'text-amber-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.GARAGE_DOOR]: {
    onLabel: 'Open',
    offLabel: 'Closed',
    onColor: 'text-amber-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.GAS]: {
    onLabel: 'Detected',
    offLabel: 'Clear',
    onColor: 'text-red-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.HEAT]: {
    onLabel: 'Hot',
    offLabel: 'Normal',
    onColor: 'text-orange-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.LIGHT]: {
    onLabel: 'Light',
    offLabel: 'No Light',
    onColor: 'text-yellow-500',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.LOCK]: {
    onLabel: 'Unlocked',
    offLabel: 'Locked',
    onColor: 'text-amber-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.MOISTURE]: {
    onLabel: 'Wet',
    offLabel: 'Dry',
    onColor: 'text-sky-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.MOTION]: {
    onLabel: 'Detected',
    offLabel: 'Clear',
    onColor: 'text-[var(--color-woow-blue)]',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.MOVING]: {
    onLabel: 'Moving',
    offLabel: 'Stopped',
    onColor: 'text-[var(--color-woow-blue)]',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.OCCUPANCY]: {
    onLabel: 'Occupied',
    offLabel: 'Clear',
    onColor: 'text-[var(--color-woow-blue)]',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.OPENING]: {
    onLabel: 'Open',
    offLabel: 'Closed',
    onColor: 'text-amber-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.PLUG]: {
    onLabel: 'Plugged In',
    offLabel: 'Unplugged',
    onColor: 'text-emerald-500',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.POWER]: {
    onLabel: 'Power',
    offLabel: 'No Power',
    onColor: 'text-emerald-500',
    offColor: 'text-red-500',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.PRESENCE]: {
    onLabel: 'Home',
    offLabel: 'Away',
    onColor: 'text-emerald-500',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.PROBLEM]: {
    onLabel: 'Problem',
    offLabel: 'OK',
    onColor: 'text-red-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.RUNNING]: {
    onLabel: 'Running',
    offLabel: 'Not Running',
    onColor: 'text-emerald-500',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.SAFETY]: {
    onLabel: 'Unsafe',
    offLabel: 'Safe',
    onColor: 'text-red-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.SMOKE]: {
    onLabel: 'Detected',
    offLabel: 'Clear',
    onColor: 'text-red-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.SOUND]: {
    onLabel: 'Detected',
    offLabel: 'Clear',
    onColor: 'text-[var(--color-woow-blue)]',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.TAMPER]: {
    onLabel: 'Tampered',
    offLabel: 'Clear',
    onColor: 'text-red-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
  [BinarySensorDeviceClass.UPDATE]: {
    onLabel: 'Available',
    offLabel: 'Up to Date',
    onColor: 'text-amber-500',
    offColor: 'text-emerald-500',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.VIBRATION]: {
    onLabel: 'Detected',
    offLabel: 'Clear',
    onColor: 'text-amber-500',
    offColor: 'text-[var(--color-text-secondary)]',
    isNormallyOff: false,
  },
  [BinarySensorDeviceClass.WINDOW]: {
    onLabel: 'Open',
    offLabel: 'Closed',
    onColor: 'text-amber-500',
    offColor: 'text-emerald-500',
    isNormallyOff: true,
  },
};

const DEFAULT_CONFIG: DeviceClassConfig = {
  onLabel: 'On',
  offLabel: 'Off',
  onColor: 'text-[var(--color-woow-blue)]',
  offColor: 'text-[var(--color-text-secondary)]',
  isNormallyOff: false,
};

export interface UseBinarySensorDisplayReturn {
  // State
  state: string;
  isOn: boolean;
  isOff: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  deviceClass?: string;
  icon?: string;

  // Display config
  config: DeviceClassConfig;
  displayLabel: string;
  displayColor: string;
}

export function useBinarySensorDisplay({
  entity,
}: UseBinarySensorDisplayOptions): UseBinarySensorDisplayReturn {
  const attrs = entity?.attributes as BinarySensorAttributes | undefined;

  // State values
  const state = entity?.state ?? 'off';
  const isOn = state === 'on';
  const isOff = state === 'off';
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Binary Sensor';

  // Get device class config
  const deviceClass = attrs?.device_class;
  const config = useMemo(() => {
    if (deviceClass && DEVICE_CLASS_CONFIG[deviceClass]) {
      return DEVICE_CLASS_CONFIG[deviceClass];
    }
    return DEFAULT_CONFIG;
  }, [deviceClass]);

  // Display values
  const displayLabel = isUnavailable ? 'Unavailable' : isOn ? config.onLabel : config.offLabel;
  const displayColor = isUnavailable ? 'text-[var(--color-text-tertiary)]' : isOn ? config.onColor : config.offColor;

  return {
    // State
    state,
    isOn,
    isOff,
    isUnavailable,
    friendlyName,

    // Attributes
    deviceClass,
    icon: attrs?.icon,

    // Display config
    config,
    displayLabel,
    displayColor,
  };
}

export default useBinarySensorDisplay;

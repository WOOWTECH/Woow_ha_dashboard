'use client';

import { useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useSensorDisplay - HA Core compatible sensor display hook
 *
 * Provides sensor display logic matching HA Core behavior.
 * Sensors are display-only entities with no control actions.
 */

// HA Core SensorDeviceClass
export enum SensorDeviceClass {
  APPARENT_POWER = 'apparent_power',
  AQI = 'aqi',
  ATMOSPHERIC_PRESSURE = 'atmospheric_pressure',
  BATTERY = 'battery',
  CO = 'carbon_monoxide',
  CO2 = 'carbon_dioxide',
  CURRENT = 'current',
  DATA_RATE = 'data_rate',
  DATA_SIZE = 'data_size',
  DATE = 'date',
  DISTANCE = 'distance',
  DURATION = 'duration',
  ENERGY = 'energy',
  ENERGY_STORAGE = 'energy_storage',
  ENUM = 'enum',
  FREQUENCY = 'frequency',
  GAS = 'gas',
  HUMIDITY = 'humidity',
  ILLUMINANCE = 'illuminance',
  IRRADIANCE = 'irradiance',
  MOISTURE = 'moisture',
  MONETARY = 'monetary',
  NITROGEN_DIOXIDE = 'nitrogen_dioxide',
  NITROGEN_MONOXIDE = 'nitrogen_monoxide',
  NITROUS_OXIDE = 'nitrous_oxide',
  OZONE = 'ozone',
  PH = 'ph',
  PM1 = 'pm1',
  PM10 = 'pm10',
  PM25 = 'pm25',
  POWER = 'power',
  POWER_FACTOR = 'power_factor',
  PRECIPITATION = 'precipitation',
  PRECIPITATION_INTENSITY = 'precipitation_intensity',
  PRESSURE = 'pressure',
  REACTIVE_POWER = 'reactive_power',
  SIGNAL_STRENGTH = 'signal_strength',
  SOUND_PRESSURE = 'sound_pressure',
  SPEED = 'speed',
  SULPHUR_DIOXIDE = 'sulphur_dioxide',
  TEMPERATURE = 'temperature',
  TIMESTAMP = 'timestamp',
  VOLATILE_ORGANIC_COMPOUNDS = 'volatile_organic_compounds',
  VOLATILE_ORGANIC_COMPOUNDS_PARTS = 'volatile_organic_compounds_parts',
  VOLTAGE = 'voltage',
  VOLUME = 'volume',
  VOLUME_STORAGE = 'volume_storage',
  WATER = 'water',
  WEIGHT = 'weight',
  WIND_SPEED = 'wind_speed',
}

// State class for sensors
export enum SensorStateClass {
  MEASUREMENT = 'measurement',
  TOTAL = 'total',
  TOTAL_INCREASING = 'total_increasing',
}

export interface SensorAttributes {
  friendly_name?: string;
  device_class?: string;
  state_class?: string;
  unit_of_measurement?: string;
  icon?: string;
  last_reset?: string;
}

export interface UseSensorDisplayOptions {
  entity?: HassEntity;
}

export interface UseSensorDisplayReturn {
  // State
  state: string;
  numericValue?: number;
  isUnavailable: boolean;
  isUnknown: boolean;
  friendlyName: string;

  // Attributes
  deviceClass?: string;
  stateClass?: string;
  unit?: string;
  icon?: string;
  lastReset?: string;

  // Display helpers
  displayValue: string;
  formattedValue: string;
}

export function useSensorDisplay({
  entity,
}: UseSensorDisplayOptions): UseSensorDisplayReturn {
  const attrs = entity?.attributes as SensorAttributes | undefined;

  // State values
  const state = entity?.state ?? 'unknown';
  const isUnavailable = state === 'unavailable';
  const isUnknown = state === 'unknown';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Sensor';

  // Parse numeric value if possible
  const numericValue = useMemo(() => {
    if (isUnavailable || isUnknown) return undefined;
    const parsed = parseFloat(state);
    return isNaN(parsed) ? undefined : parsed;
  }, [state, isUnavailable, isUnknown]);

  // Format display value
  const displayValue = useMemo(() => {
    if (isUnavailable) return 'Unavailable';
    if (isUnknown) return 'Unknown';
    return state;
  }, [state, isUnavailable, isUnknown]);

  // Format value with unit
  const formattedValue = useMemo(() => {
    if (isUnavailable) return 'Unavailable';
    if (isUnknown) return 'Unknown';
    const unit = attrs?.unit_of_measurement;
    if (unit) {
      return `${state} ${unit}`;
    }
    return state;
  }, [state, attrs?.unit_of_measurement, isUnavailable, isUnknown]);

  return {
    // State
    state,
    numericValue,
    isUnavailable,
    isUnknown,
    friendlyName,

    // Attributes
    deviceClass: attrs?.device_class,
    stateClass: attrs?.state_class,
    unit: attrs?.unit_of_measurement,
    icon: attrs?.icon,
    lastReset: attrs?.last_reset,

    // Display helpers
    displayValue,
    formattedValue,
  };
}

export default useSensorDisplay;

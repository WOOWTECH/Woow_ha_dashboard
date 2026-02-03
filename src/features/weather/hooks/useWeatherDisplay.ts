'use client';

import { useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useWeatherDisplay - HA Core compatible weather entity display hook
 *
 * Provides weather entity display logic matching HA Core behavior.
 * Weather entities show current conditions and forecasts.
 */

// HA Core weather conditions
export enum WeatherCondition {
  CLEAR_NIGHT = 'clear-night',
  CLOUDY = 'cloudy',
  EXCEPTIONAL = 'exceptional',
  FOG = 'fog',
  HAIL = 'hail',
  LIGHTNING = 'lightning',
  LIGHTNING_RAINY = 'lightning-rainy',
  PARTLYCLOUDY = 'partlycloudy',
  POURING = 'pouring',
  RAINY = 'rainy',
  SNOWY = 'snowy',
  SNOWY_RAINY = 'snowy-rainy',
  SUNNY = 'sunny',
  WINDY = 'windy',
  WINDY_VARIANT = 'windy-variant',
}

export interface ForecastEntry {
  datetime: string;
  condition?: string;
  temperature?: number;
  templow?: number;
  precipitation?: number;
  precipitation_probability?: number;
  humidity?: number;
  wind_speed?: number;
  wind_bearing?: number;
}

export interface WeatherAttributes {
  friendly_name?: string;
  temperature?: number;
  temperature_unit?: string;
  humidity?: number;
  pressure?: number;
  pressure_unit?: string;
  wind_speed?: number;
  wind_speed_unit?: string;
  wind_bearing?: number;
  visibility?: number;
  visibility_unit?: string;
  ozone?: number;
  uv_index?: number;
  dew_point?: number;
  apparent_temperature?: number;
  cloud_coverage?: number;
  forecast?: ForecastEntry[];
  attribution?: string;
}

export interface UseWeatherDisplayOptions {
  entity?: HassEntity;
}

export interface UseWeatherDisplayReturn {
  // State
  state: string;
  condition: string;
  isUnavailable: boolean;
  friendlyName: string;

  // Current conditions
  temperature?: number;
  temperatureUnit: string;
  humidity?: number;
  pressure?: number;
  pressureUnit: string;
  windSpeed?: number;
  windSpeedUnit: string;
  windBearing?: number;
  visibility?: number;
  visibilityUnit: string;
  uvIndex?: number;
  dewPoint?: number;
  apparentTemperature?: number;
  cloudCoverage?: number;

  // Forecast
  forecast: ForecastEntry[];
  hasForecast: boolean;

  // Display helpers
  conditionDisplay: string;
  windDirection: string;
  attribution?: string;
}

// Condition display names
const CONDITION_DISPLAY: Record<string, string> = {
  [WeatherCondition.CLEAR_NIGHT]: 'Clear Night',
  [WeatherCondition.CLOUDY]: 'Cloudy',
  [WeatherCondition.EXCEPTIONAL]: 'Exceptional',
  [WeatherCondition.FOG]: 'Fog',
  [WeatherCondition.HAIL]: 'Hail',
  [WeatherCondition.LIGHTNING]: 'Lightning',
  [WeatherCondition.LIGHTNING_RAINY]: 'Thunderstorm',
  [WeatherCondition.PARTLYCLOUDY]: 'Partly Cloudy',
  [WeatherCondition.POURING]: 'Pouring Rain',
  [WeatherCondition.RAINY]: 'Rain',
  [WeatherCondition.SNOWY]: 'Snow',
  [WeatherCondition.SNOWY_RAINY]: 'Sleet',
  [WeatherCondition.SUNNY]: 'Sunny',
  [WeatherCondition.WINDY]: 'Windy',
  [WeatherCondition.WINDY_VARIANT]: 'Windy',
};

// Wind direction from bearing
function getWindDirection(bearing?: number): string {
  if (bearing === undefined) return '';
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index];
}

export function useWeatherDisplay({
  entity,
}: UseWeatherDisplayOptions): UseWeatherDisplayReturn {
  const attrs = entity?.attributes as WeatherAttributes | undefined;

  // State values
  const state = entity?.state ?? 'unknown';
  const condition = state;
  const isUnavailable = state === 'unavailable' || state === 'unknown';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Weather';

  // Current conditions
  const temperature = attrs?.temperature;
  const temperatureUnit = attrs?.temperature_unit ?? '°C';
  const humidity = attrs?.humidity;
  const pressure = attrs?.pressure;
  const pressureUnit = attrs?.pressure_unit ?? 'hPa';
  const windSpeed = attrs?.wind_speed;
  const windSpeedUnit = attrs?.wind_speed_unit ?? 'km/h';
  const windBearing = attrs?.wind_bearing;
  const visibility = attrs?.visibility;
  const visibilityUnit = attrs?.visibility_unit ?? 'km';

  // Forecast
  const forecast = attrs?.forecast ?? [];
  const hasForecast = forecast.length > 0;

  // Display helpers
  const conditionDisplay = useMemo(() => {
    if (isUnavailable) return 'Unavailable';
    return CONDITION_DISPLAY[condition] ?? condition.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }, [condition, isUnavailable]);

  const windDirection = useMemo(() => getWindDirection(windBearing), [windBearing]);

  return {
    // State
    state,
    condition,
    isUnavailable,
    friendlyName,

    // Current conditions
    temperature,
    temperatureUnit,
    humidity,
    pressure,
    pressureUnit,
    windSpeed,
    windSpeedUnit,
    windBearing,
    visibility,
    visibilityUnit,
    uvIndex: attrs?.uv_index,
    dewPoint: attrs?.dew_point,
    apparentTemperature: attrs?.apparent_temperature,
    cloudCoverage: attrs?.cloud_coverage,

    // Forecast
    forecast,
    hasForecast,

    // Display helpers
    conditionDisplay,
    windDirection,
    attribution: attrs?.attribution,
  };
}

export default useWeatherDisplay;

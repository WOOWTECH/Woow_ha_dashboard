'use client';

import React from 'react';
import type { HassEntity } from '@/types/ha';
import { useWeatherDisplay, WeatherCondition } from '../hooks/useWeatherDisplay';

export interface WoowWeatherEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowWeatherEntityControls - HA Core logic + Woowtech visual styling
 *
 * Display-only component for weather entities.
 * Shows current conditions, temperature, and forecast.
 *
 * Visual Design:
 * - Glass morphism cards with backdrop blur
 * - Woowtech blue (#6183FC) accent
 * - Weather condition icons
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowWeatherEntityControls({
  entity,
}: WoowWeatherEntityControlsProps) {
  const {
    friendlyName,
    condition,
    conditionDisplay,
    isUnavailable,
    temperature,
    temperatureUnit,
    humidity,
    windSpeed,
    windSpeedUnit,
    windDirection,
    pressure,
    pressureUnit,
    visibility,
    visibilityUnit,
    uvIndex,
    forecast,
    hasForecast,
    attribution,
  } = useWeatherDisplay({ entity });

  // Weather condition icon
  const getConditionIcon = (cond: string, size = 'w-12 h-12') => {
    const iconClass = `${size} text-current`;
    switch (cond) {
      case WeatherCondition.SUNNY:
        return (
          <svg className={iconClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        );
      case WeatherCondition.CLEAR_NIGHT:
        return (
          <svg className={iconClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
        );
      case WeatherCondition.CLOUDY:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
        );
      case WeatherCondition.PARTLYCLOUDY:
        return (
          <svg className={iconClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M12.74 5.47A5.5 5.5 0 0117 10.5c.003.251-.01.501-.038.75A4 4 0 0118 19H7a4 4 0 01-.38-7.97A5.5 5.5 0 0112.74 5.47zM9.5 6a3.5 3.5 0 00-3.5 3.5c0 .238.024.47.07.694A2 2 0 007 17h11a2 2 0 00.178-3.992A3.5 3.5 0 0014.5 9.5c0-.169.012-.335.035-.498A3.5 3.5 0 009.5 6z" />
            <path d="M20 3v2m2.5 2.5l-1.42 1.42M23 12h-2" opacity={0.6} />
          </svg>
        );
      case WeatherCondition.RAINY:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 19v2m4-2v2m4-2v2" />
          </svg>
        );
      case WeatherCondition.POURING:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 19v3m5-3v3m5-3v3" />
          </svg>
        );
      case WeatherCondition.LIGHTNING:
      case WeatherCondition.LIGHTNING_RAINY:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16l-2 4 4-1-2 4" />
          </svg>
        );
      case WeatherCondition.SNOWY:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            <circle cx="8" cy="21" r="1" fill="currentColor" />
            <circle cx="12" cy="20" r="1" fill="currentColor" />
            <circle cx="16" cy="21" r="1" fill="currentColor" />
          </svg>
        );
      case WeatherCondition.FOG:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" d="M4 12h16M4 16h16M4 20h16" />
          </svg>
        );
      case WeatherCondition.WINDY:
      case WeatherCondition.WINDY_VARIANT:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.59 4.59A2 2 0 1111 8H2m10.59 11.41A2 2 0 1014 16H2m15.73-8.27A2.5 2.5 0 1119.5 12H2" />
          </svg>
        );
      default:
        return (
          <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
        );
    }
  };

  // Condition color
  const getConditionColor = () => {
    switch (condition) {
      case WeatherCondition.SUNNY:
        return 'text-amber-500';
      case WeatherCondition.CLEAR_NIGHT:
        return 'text-indigo-400';
      case WeatherCondition.RAINY:
      case WeatherCondition.POURING:
        return 'text-sky-500';
      case WeatherCondition.LIGHTNING:
      case WeatherCondition.LIGHTNING_RAINY:
        return 'text-yellow-500';
      case WeatherCondition.SNOWY:
      case WeatherCondition.SNOWY_RAINY:
        return 'text-slate-300';
      default:
        return 'text-[var(--color-woow-blue)]';
    }
  };

  if (isUnavailable) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <div
          className="p-6 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl text-center"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="text-[var(--color-text-tertiary)]">Weather data unavailable</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Current conditions */}
      <div
        className="p-6 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          <div className={getConditionColor()}>
            {getConditionIcon(condition)}
          </div>
          <div className="flex-1">
            <div className="font-medium text-sm text-[var(--color-text-secondary)] font-['Outfit',sans-serif]">
              {friendlyName}
            </div>
            <div className="font-semibold text-lg text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {conditionDisplay}
            </div>
          </div>
          {temperature !== undefined && (
            <div className="text-4xl font-bold text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {Math.round(temperature)}{temperatureUnit}
            </div>
          )}
        </div>
      </div>

      {/* Weather details grid */}
      <div className="grid grid-cols-2 gap-3">
        {humidity !== undefined && (
          <div
            className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
            style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
          >
            <div className="flex items-center gap-2 text-sky-500 mb-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              <span className="text-xs font-medium">Humidity</span>
            </div>
            <div className="text-2xl font-semibold text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {humidity}%
            </div>
          </div>
        )}

        {windSpeed !== undefined && (
          <div
            className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
            style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
          >
            <div className="flex items-center gap-2 text-slate-500 mb-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.59 4.59A2 2 0 1111 8H2m10.59 11.41A2 2 0 1014 16H2m15.73-8.27A2.5 2.5 0 1119.5 12H2" />
              </svg>
              <span className="text-xs font-medium">Wind</span>
            </div>
            <div className="text-2xl font-semibold text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {Math.round(windSpeed)} <span className="text-sm font-normal">{windSpeedUnit}</span>
            </div>
            {windDirection && (
              <div className="text-xs text-[var(--color-text-secondary)] mt-1">{windDirection}</div>
            )}
          </div>
        )}

        {pressure !== undefined && (
          <div
            className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
            style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
          >
            <div className="flex items-center gap-2 text-emerald-500 mb-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="text-xs font-medium">Pressure</span>
            </div>
            <div className="text-2xl font-semibold text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {Math.round(pressure)} <span className="text-sm font-normal">{pressureUnit}</span>
            </div>
          </div>
        )}

        {visibility !== undefined && (
          <div
            className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
            style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
          >
            <div className="flex items-center gap-2 text-amber-500 mb-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="text-xs font-medium">Visibility</span>
            </div>
            <div className="text-2xl font-semibold text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {visibility} <span className="text-sm font-normal">{visibilityUnit}</span>
            </div>
          </div>
        )}

        {uvIndex !== undefined && (
          <div
            className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
            style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
          >
            <div className="flex items-center gap-2 text-orange-500 mb-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
              <span className="text-xs font-medium">UV Index</span>
            </div>
            <div className="text-2xl font-semibold text-[var(--color-text-primary)] font-['DM_Sans',sans-serif]">
              {uvIndex}
            </div>
          </div>
        )}
      </div>

      {/* Forecast */}
      {hasForecast && (
        <div
          className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="text-sm font-medium text-[var(--color-text-secondary)] mb-3 font-['Outfit',sans-serif]">
            Forecast
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {forecast.slice(0, 7).map((entry, index) => {
              const date = new Date(entry.datetime);
              const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
              return (
                <div
                  key={index}
                  className="flex-shrink-0 flex flex-col items-center gap-1 p-3 rounded-xl bg-black/5 dark:bg-white/5 min-w-[64px]"
                >
                  <div className="text-xs font-medium text-[var(--color-text-secondary)]">{dayName}</div>
                  <div className={`${getConditionColor()} my-1`}>
                    {getConditionIcon(entry.condition ?? condition, 'w-6 h-6')}
                  </div>
                  <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {entry.temperature !== undefined ? `${Math.round(entry.temperature)}°` : '--'}
                  </div>
                  {entry.templow !== undefined && (
                    <div className="text-xs text-[var(--color-text-tertiary)]">
                      {Math.round(entry.templow)}°
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Attribution */}
      {attribution && (
        <div className="text-xs text-center text-[var(--color-text-tertiary)]">
          {attribution}
        </div>
      )}
    </div>
  );
}

export default WoowWeatherEntityControls;

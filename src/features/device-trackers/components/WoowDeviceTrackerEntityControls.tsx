'use client';

import React from 'react';
import type { HassEntity } from '@/types/ha';
import { useDeviceTrackerDisplay } from '../hooks/useDeviceTrackerDisplay';

export interface WoowDeviceTrackerEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowDeviceTrackerEntityControls - HA Core logic + Woowtech visual styling
 *
 * Display-only component for device tracker entities.
 * Shows location state with optional GPS coordinates and battery level.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (#6183FC) accent for active zones
 * - Entity picture/avatar display
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowDeviceTrackerEntityControls({
  entity,
}: WoowDeviceTrackerEntityControlsProps) {
  const {
    friendlyName,
    displayState,
    displayColor,
    isHome,
    isNotHome,
    isUnavailable,
    sourceType,
    latitude,
    longitude,
    gpsAccuracy,
    batteryLevel,
    entityPicture,
    hasLocation,
  } = useDeviceTrackerDisplay({ entity });

  // Source type icon
  const getSourceIcon = () => {
    switch (sourceType) {
      case 'gps':
        return (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      case 'router':
        return (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.14 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
          </svg>
        );
      case 'bluetooth':
      case 'bluetooth_le':
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.71 7.71L12 2h-1v7.59L6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 11 14.41V22h1l5.71-5.71-4.3-4.29 4.3-4.29zM13 5.83l1.88 1.88L13 9.59V5.83zm1.88 10.46L13 18.17v-3.76l1.88 1.88z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
        );
    }
  };

  // State icon
  const getStateIcon = () => {
    if (isHome) {
      return (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      );
    }
    if (isNotHome) {
      return (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    }
    // Custom zone
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    );
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header with entity picture and state */}
      <div
        className="flex items-center gap-4 p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        {/* Entity picture or avatar */}
        <div className="relative flex-shrink-0">
          {entityPicture ? (
            <img
              src={entityPicture}
              alt={friendlyName}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-white/50"
            />
          ) : (
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${displayColor} bg-current/10`}>
              {getStateIcon()}
            </div>
          )}
          {/* Battery indicator */}
          {batteryLevel !== undefined && (
            <div className={`absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
              batteryLevel <= 20 ? 'bg-red-500 text-white' :
              batteryLevel <= 50 ? 'bg-amber-500 text-white' :
              'bg-emerald-500 text-white'
            }`}>
              {batteryLevel}%
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-medium text-lg text-[var(--color-text-primary)] truncate font-['Outfit',sans-serif]">
            {friendlyName}
          </div>
          <div className={`text-2xl font-semibold ${displayColor} font-['DM_Sans',sans-serif]`}>
            {displayState}
          </div>
        </div>

        {/* Source type badge */}
        {sourceType && (
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 text-xs text-[var(--color-text-secondary)]">
            {getSourceIcon()}
            <span className="capitalize">{sourceType.replace('_', ' ')}</span>
          </div>
        )}
      </div>

      {/* GPS Coordinates (if available) */}
      {hasLocation && !isUnavailable && (
        <div
          className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="text-sm font-medium text-[var(--color-text-secondary)] mb-3 font-['Outfit',sans-serif]">
            Location
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-[var(--color-text-tertiary)] mb-1">Latitude</div>
              <div className="font-mono text-sm text-[var(--color-text-primary)]">
                {latitude?.toFixed(6)}°
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--color-text-tertiary)] mb-1">Longitude</div>
              <div className="font-mono text-sm text-[var(--color-text-primary)]">
                {longitude?.toFixed(6)}°
              </div>
            </div>
          </div>
          {gpsAccuracy !== undefined && (
            <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-tertiary)]">GPS Accuracy</span>
                <span className="font-mono text-sm text-[var(--color-text-primary)]">
                  ±{gpsAccuracy}m
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Unavailable state */}
      {isUnavailable && (
        <div
          className="p-4 rounded-[20px] bg-black/5 dark:bg-white/5 text-center"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="text-[var(--color-text-tertiary)] text-sm">
            Location unavailable
          </div>
        </div>
      )}
    </div>
  );
}

export default WoowDeviceTrackerEntityControls;

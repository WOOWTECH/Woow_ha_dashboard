'use client';

import { useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useDeviceTrackerDisplay - HA Core compatible device tracker display hook
 *
 * Provides device tracker display logic matching HA Core behavior.
 * Device trackers show location/zone state for people and devices.
 */

// HA Core DeviceTrackerSourceType
export enum DeviceTrackerSourceType {
  GPS = 'gps',
  ROUTER = 'router',
  BLUETOOTH = 'bluetooth',
  BLUETOOTH_LE = 'bluetooth_le',
}

export interface DeviceTrackerAttributes {
  friendly_name?: string;
  source_type?: string;
  latitude?: number;
  longitude?: number;
  gps_accuracy?: number;
  altitude?: number;
  course?: number;
  speed?: number;
  battery_level?: number;
  icon?: string;
  entity_picture?: string;
}

export interface UseDeviceTrackerDisplayOptions {
  entity?: HassEntity;
}

export interface UseDeviceTrackerDisplayReturn {
  // State
  state: string;
  isHome: boolean;
  isNotHome: boolean;
  isUnavailable: boolean;
  friendlyName: string;
  zone: string;

  // Attributes
  sourceType?: string;
  latitude?: number;
  longitude?: number;
  gpsAccuracy?: number;
  altitude?: number;
  course?: number;
  speed?: number;
  batteryLevel?: number;
  entityPicture?: string;

  // Display values
  displayState: string;
  displayColor: string;
  hasLocation: boolean;
}

export function useDeviceTrackerDisplay({
  entity,
}: UseDeviceTrackerDisplayOptions): UseDeviceTrackerDisplayReturn {
  const attrs = entity?.attributes as DeviceTrackerAttributes | undefined;

  // State values
  const state = entity?.state ?? 'unknown';
  const isHome = state === 'home';
  const isNotHome = state === 'not_home';
  const isUnavailable = state === 'unavailable' || state === 'unknown';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Device Tracker';

  // Zone is either 'home', 'not_home', or a specific zone name
  const zone = state;

  // Location data
  const latitude = attrs?.latitude;
  const longitude = attrs?.longitude;
  const hasLocation = latitude !== undefined && longitude !== undefined;

  // Display state formatting
  const displayState = useMemo(() => {
    if (isUnavailable) return 'Unknown';
    if (isHome) return 'Home';
    if (isNotHome) return 'Away';
    // Capitalize zone name for display
    return state
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }, [state, isUnavailable, isHome, isNotHome]);

  // Display color based on state
  const displayColor = useMemo(() => {
    if (isUnavailable) return 'text-[var(--color-text-tertiary)]';
    if (isHome) return 'text-emerald-500';
    if (isNotHome) return 'text-[var(--color-text-secondary)]';
    // Custom zone - use blue
    return 'text-[var(--color-woow-blue)]';
  }, [isUnavailable, isHome, isNotHome]);

  return {
    // State
    state,
    isHome,
    isNotHome,
    isUnavailable,
    friendlyName,
    zone,

    // Attributes
    sourceType: attrs?.source_type,
    latitude,
    longitude,
    gpsAccuracy: attrs?.gps_accuracy,
    altitude: attrs?.altitude,
    course: attrs?.course,
    speed: attrs?.speed,
    batteryLevel: attrs?.battery_level,
    entityPicture: attrs?.entity_picture,

    // Display values
    displayState,
    displayColor,
    hasLocation,
  };
}

export default useDeviceTrackerDisplay;

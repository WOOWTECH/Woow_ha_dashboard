"use client";

import { useMemo } from "react";

/**
 * Permission hooks - simplified stubs.
 *
 * The Permission Manager now syncs with HA Permission Manager addon entities.
 * These hooks return "always allowed" for now since the addon handles
 * actual permission enforcement on the HA side.
 *
 * Future: Could check against current user's permissions from HA entities.
 */

type ResourceType = "area" | "label" | "device" | "panel";

/**
 * Hook for checking permissions on a specific resource.
 * Currently returns always-allowed as permissions are managed by HA.
 */
export function usePermission(_resourceType: ResourceType, _resourceId: string) {
  return useMemo(
    () => ({
      canAccess: true,
      canControl: true,
      hasFull: true,
      isAdmin: true,
      isLoggedIn: true,
    }),
    []
  );
}

/**
 * Hook for checking panel access (e.g., sidebar navigation).
 * Currently returns always-allowed.
 */
export function usePanelPermission() {
  return useMemo(
    () => ({
      canAccessPanel: (_panelId: string) => true,
      isAdmin: true,
    }),
    []
  );
}

/**
 * Hook for checking area access.
 * Currently returns always-allowed.
 */
export function useAreaPermission() {
  return useMemo(
    () => ({
      canAccessArea: (_areaId: string) => true,
      canControlArea: (_areaId: string) => true,
      isAdmin: true,
    }),
    []
  );
}

/**
 * Hook for checking device access.
 * Currently returns always-allowed.
 */
export function useDevicePermission() {
  return useMemo(
    () => ({
      canAccessDevice: (_deviceId: string) => true,
      canControlDevice: (_deviceId: string) => true,
      isAdmin: true,
    }),
    []
  );
}

/**
 * Hook for checking label access.
 * Currently returns always-allowed.
 */
export function useLabelPermission() {
  return useMemo(
    () => ({
      canAccessLabel: (_labelId: string) => true,
      canControlLabel: (_labelId: string) => true,
      isAdmin: true,
    }),
    []
  );
}

/**
 * Hook for batch checking multiple resources.
 * Currently returns all items (no filtering).
 */
export function usePermissionFilter(_resourceType: ResourceType) {
  return useMemo(
    () => ({
      filterAccessible: <T>(items: T[], _getResourceId: (item: T) => string): T[] => {
        return items; // Return all items, no filtering
      },
    }),
    []
  );
}

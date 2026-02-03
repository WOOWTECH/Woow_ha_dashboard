"use client";

/**
 * PermissionInitializer - No longer needed.
 *
 * The Permission Manager now loads permissions on-demand from HA entities
 * when the user navigates to the Permission Manager page.
 *
 * This component is kept as a no-op for backwards compatibility
 * with providers.tsx.
 */
export function PermissionInitializer() {
  // No initialization needed - permissions load on-demand in PermissionManager
  return null;
}

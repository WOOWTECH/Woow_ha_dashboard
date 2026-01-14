/**
 * Check if an entity state is unavailable or unknown.
 * Both states indicate the entity cannot be controlled.
 */
export function isUnavailableState(state: string | undefined | null): boolean {
  return state === "unavailable" || state === "unknown";
}

/**
 * Check if an entity state represents an "on" or active state.
 */
export function isActiveState(state: string | undefined | null): boolean {
  if (!state) return false;
  const lowerState = state.toLowerCase();
  return ["on", "home", "open", "playing", "active", "heat", "cool", "heat_cool", "auto"].includes(lowerState);
}

/**
 * Check if an entity state represents an "off" or inactive state.
 */
export function isInactiveState(state: string | undefined | null): boolean {
  if (!state) return false;
  const lowerState = state.toLowerCase();
  return ["off", "away", "closed", "paused", "idle", "standby"].includes(lowerState);
}

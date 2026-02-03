/**
 * Date utility functions for HA Dashboard
 */

/**
 * Converts a date string to a human-readable relative time string.
 * Used by automation, script, and other entity types to show "last triggered" times.
 *
 * @param dateString - ISO date string or undefined
 * @returns Human-readable relative time (e.g., "Just now", "5m ago", "2h ago", "3d ago")
 */
export function getRelativeTime(dateString?: string): string {
  if (!dateString) return 'Never';

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

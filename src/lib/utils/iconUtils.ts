/**
 * Icon Utilities - Lightweight icon path resolution without bundling @mdi/js
 *
 * This module provides icon path resolution using dynamic imports to avoid
 * bundling the entire @mdi/js library (~7MB) in the initial page load.
 *
 * For frequently used icons, we cache them after first load.
 */

// Cache for loaded icon paths
const iconCache = new Map<string, string>();

// Convert HA icon name to MDI export name (lightbulb -> mdiLightbulb)
function toMdiExportName(haName: string): string {
  // Remove mdi: prefix if present
  const name = haName.replace(/^mdi:/, "");
  // Convert kebab-case to PascalCase and add mdi prefix
  return "mdi" + name
    .split("-")
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/**
 * Get icon path from HA icon name - returns cached value or null
 * Use this for synchronous access to previously loaded icons
 */
export function getIconPathSync(haIconName: string): string | null {
  if (!haIconName) return null;
  const exportName = toMdiExportName(haIconName);
  return iconCache.get(exportName) || null;
}

/**
 * Load and cache icon path from HA icon name
 * Use this when you need to ensure the icon is available
 */
export async function loadIconPath(haIconName: string): Promise<string | null> {
  if (!haIconName) return null;

  const exportName = toMdiExportName(haIconName);

  // Check cache first
  if (iconCache.has(exportName)) {
    return iconCache.get(exportName)!;
  }

  try {
    // Dynamic import - only loads the specific icon we need
    const mdiModule = await import("@mdi/js");
    const path = (mdiModule as unknown as Record<string, string>)[exportName];
    if (path && typeof path === "string") {
      iconCache.set(exportName, path);
      return path;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Preload common icons for faster access
 * Call this early in app initialization
 */
export async function preloadCommonIcons(): Promise<void> {
  const commonIcons = [
    "mdi:home",
    "mdi:cog",
    "mdi:menu",
    "mdi:close",
    "mdi:check",
    "mdi:lightbulb",
    "mdi:thermometer",
    "mdi:fan",
    "mdi:lock",
    "mdi:door",
  ];

  await Promise.all(commonIcons.map(loadIconPath));
}

// Default fallback icons - these are embedded to avoid async loading for critical UI
export const FALLBACK_ICONS = {
  home: "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z", // mdiHome
  cog: "M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z", // mdiCog
};

"use client";

import { useEffect } from "react";
import { useSiteSettings, hexToHslString, hexToRgbString } from "@/stores/siteSettingsStore";

/**
 * ThemeManager - Client component that injects dynamic theme values
 *
 * Responsibilities:
 * - Updates document.title based on siteTitle
 * - Injects --primary CSS variable for theme color
 *
 * Must be placed in the root layout to ensure global theme application.
 */
export function ThemeManager() {
  // Subscribe to store values
  const siteTitle = useSiteSettings((state) => state.siteTitle);
  const primaryColor = useSiteSettings((state) => state.primaryColor);
  const hasHydrated = useSiteSettings((state) => state._hasHydrated);

  // Update document title - run on every change
  useEffect(() => {
    if (siteTitle && typeof document !== "undefined") {
      document.title = siteTitle;
      console.log("[ThemeManager] Title updated:", siteTitle);
    }
  }, [siteTitle]);

  // Update primary color CSS variable - run on every change
  useEffect(() => {
    if (primaryColor && typeof document !== "undefined") {
      const root = document.documentElement;

      // Set the hex value for direct use
      root.style.setProperty("--color-woow-blue", primaryColor);

      // Set HSL format for shadcn compatibility
      const hslValue = hexToHslString(primaryColor);
      root.style.setProperty("--primary", hslValue);

      // Set accent color in RGB format (space-separated values like "97 131 252")
      const rgbValue = hexToRgbString(primaryColor);
      root.style.setProperty("--accent", rgbValue);
      root.style.setProperty("--accent-hover", rgbValue);

      // Update meta theme-color for mobile browsers
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor) {
        metaThemeColor.setAttribute("content", primaryColor);
      } else {
        const meta = document.createElement("meta");
        meta.name = "theme-color";
        meta.content = primaryColor;
        document.head.appendChild(meta);
      }

      console.log("[ThemeManager] Color updated:", primaryColor, "RGB:", rgbValue);
    }
  }, [primaryColor]);

  // Debug: Log hydration state
  useEffect(() => {
    console.log("[ThemeManager] Hydration state:", hasHydrated, "Values:", { siteTitle, primaryColor });
  }, [hasHydrated, siteTitle, primaryColor]);

  // This component doesn't render anything visible
  return null;
}

export default ThemeManager;

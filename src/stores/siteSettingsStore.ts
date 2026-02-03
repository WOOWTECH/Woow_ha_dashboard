import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// Preset color palette
export const PRESET_COLORS = [
  { name: "Azure Blue", value: "#6183FC" },
  { name: "Emerald Green", value: "#10B981" },
  { name: "Sunset Orange", value: "#F97316" },
  { name: "Royal Purple", value: "#8B5CF6" },
  { name: "Rose Pink", value: "#EC4899" },
  { name: "Cyan", value: "#06B6D4" },
  { name: "Amber", value: "#F59E0B" },
  { name: "Slate", value: "#64748B" },
] as const;

export interface SiteSettings {
  siteTitle: string;
  siteIcon: string;
  primaryColor: string;
}

interface SiteSettingsStore extends SiteSettings {
  // Hydration state
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  // Actions
  setSiteTitle: (title: string) => void;
  setSiteIcon: (icon: string) => void;
  setPrimaryColor: (color: string) => void;
  updateSettings: (settings: Partial<SiteSettings>) => void;
  resetToDefaults: () => void;
}

const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: "HA Dashboard",
  siteIcon: "mdiHome",
  primaryColor: "#6183FC",
};

export const useSiteSettings = create<SiteSettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      _hasHydrated: false,

      setHasHydrated: (state: boolean) => {
        set({ _hasHydrated: state });
      },

      setSiteTitle: (title: string) => {
        set({ siteTitle: title });
        // Directly update DOM for immediate feedback
        if (typeof document !== "undefined" && title) {
          document.title = title;
        }
        console.log("[SiteSettings] Title set to:", title);
      },

      setSiteIcon: (icon: string) => {
        set({ siteIcon: icon });
        console.log("[SiteSettings] Icon set to:", icon);
      },

      setPrimaryColor: (color: string) => {
        set({ primaryColor: color });
        // Directly update DOM for immediate feedback
        if (typeof document !== "undefined" && color) {
          const root = document.documentElement;
          root.style.setProperty("--color-woow-blue", color);
          // Convert to RGB for accent
          const hex = color.replace(/^#/, "");
          const r = parseInt(hex.slice(0, 2), 16);
          const g = parseInt(hex.slice(2, 4), 16);
          const b = parseInt(hex.slice(4, 6), 16);
          root.style.setProperty("--accent", `${r} ${g} ${b}`);
          root.style.setProperty("--accent-hover", `${r} ${g} ${b}`);
        }
        console.log("[SiteSettings] Color set to:", color);
      },

      updateSettings: (settings: Partial<SiteSettings>) => {
        set((state) => ({ ...state, ...settings }));
      },

      resetToDefaults: () => {
        set(DEFAULT_SETTINGS);
      },
    }),
    {
      name: "woowtech-site-settings",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        siteTitle: state.siteTitle,
        siteIcon: state.siteIcon,
        primaryColor: state.primaryColor,
      }),
      onRehydrateStorage: () => (state) => {
        console.log("[SiteSettings] Hydration complete:", state);
        state?.setHasHydrated(true);
      },
    }
  )
);

// Selector hooks for granular subscriptions
export const useSiteTitle = () => useSiteSettings((state) => state.siteTitle);
export const useSiteIcon = () => useSiteSettings((state) => state.siteIcon);
export const usePrimaryColor = () => useSiteSettings((state) => state.primaryColor);

// Helper function to convert hex to HSL (for CSS variable injection)
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  // Remove # if present
  hex = hex.replace(/^#/, "");

  // Parse hex values
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// Helper to generate CSS HSL string
export function hexToHslString(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  return `${h} ${s}% ${l}%`;
}

// Helper to convert hex to RGB values string (space-separated)
export function hexToRgbString(hex: string): string {
  hex = hex.replace(/^#/, "");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

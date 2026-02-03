"use client";

import React, { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils/cn";
import { MdiIcon } from "./MdiIcon";
import { Search, X } from "lucide-react";
import * as mdiIcons from "@mdi/js";

// Convert camelCase to kebab-case for HA format (mdiLightbulb -> lightbulb)
function toHaIconName(mdiName: string): string {
  // Remove 'mdi' prefix and convert to kebab-case
  return mdiName
    .replace(/^mdi/, "")
    .replace(/([A-Z])/g, "-$1")
    .toLowerCase()
    .replace(/^-/, "");
}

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

// Get icon path from HA icon name
export function getIconPath(haIconName: string): string | null {
  if (!haIconName) return null;
  const exportName = toMdiExportName(haIconName);
  const path = (mdiIcons as Record<string, string>)[exportName];
  return path || null;
}

// Common icons organized by category - these are frequently used in HA
const ICON_CATEGORIES: Record<string, string[]> = {
  "Lighting": [
    "mdiLightbulb", "mdiLightbulbOff", "mdiLightbulbOn", "mdiCeilingLight",
    "mdiFloorLamp", "mdiDeskLamp", "mdiLampOutline", "mdiLedStrip",
    "mdiStringLights", "mdiTrackLight", "mdiWallSconce",
  ],
  "Switches & Power": [
    "mdiToggleSwitch", "mdiToggleSwitchOff", "mdiPowerPlug", "mdiPowerPlugOff",
    "mdiPowerSocket", "mdiFlash", "mdiFlashOff", "mdiLightningBolt",
    "mdiPower", "mdiPowerOn", "mdiPowerOff",
  ],
  "Climate": [
    "mdiThermostat", "mdiThermometer", "mdiSnowflake", "mdiFire",
    "mdiHeatWave", "mdiFan", "mdiAirConditioner", "mdiRadiator",
    "mdiWaterPercent", "mdiWeatherWindy",
  ],
  "Security": [
    "mdiLock", "mdiLockOpen", "mdiLockOutline", "mdiShieldHome",
    "mdiShieldLock", "mdiAlarm", "mdiMotionSensor", "mdiCctv",
    "mdiDoorbell", "mdiGate", "mdiGateOpen",
  ],
  "Doors & Windows": [
    "mdiDoorOpen", "mdiDoorClosed", "mdiDoor", "mdiGarageDoor",
    "mdiGarage", "mdiGarageOpen", "mdiWindowOpen", "mdiWindowClosed",
    "mdiWindowOpenVariant", "mdiWindowClosedVariant",
  ],
  "Covers & Blinds": [
    "mdiBlinds", "mdiBlindsOpen", "mdiCurtains", "mdiCurtainsClosed",
    "mdiWindowShutter", "mdiWindowShutterOpen", "mdiRollerShade",
    "mdiAwning", "mdiAwningOutline",
  ],
  "Media": [
    "mdiTelevision", "mdiSpeaker", "mdiCast", "mdiCastConnected",
    "mdiPlay", "mdiPause", "mdiStop", "mdiVolumeHigh",
    "mdiVolumeMedium", "mdiVolumeLow", "mdiVolumeOff",
  ],
  "Appliances": [
    "mdiWashingMachine", "mdiFridge", "mdiStove", "mdiMicrowave",
    "mdiDishwasher", "mdiRobotVacuum", "mdiRobotMower", "mdiCoffeeMaker",
    "mdiWaterBoiler", "mdiToaster",
  ],
  "Sensors": [
    "mdiEye", "mdiMotionSensor", "mdiThermometer", "mdiWaterPercent",
    "mdiGauge", "mdiBattery", "mdiSignal", "mdiSmoke",
    "mdiWater", "mdiMolecule", "mdiMoleculeCo2",
  ],
  "Rooms": [
    "mdiSofa", "mdiBed", "mdiShower", "mdiSilverwareForkKnife",
    "mdiDesk", "mdiGarage", "mdiHome", "mdiHomeOutline",
    "mdiOfficeBuilding", "mdiWarehouse",
  ],
  "Automation": [
    "mdiRobot", "mdiScriptText", "mdiPalette", "mdiCalendar",
    "mdiClipboardList", "mdiCog", "mdiTimerOutline", "mdiCounter",
    "mdiAlertCircle", "mdiBell",
  ],
  "Weather": [
    "mdiWeatherSunny", "mdiWeatherCloudy", "mdiWeatherRainy", "mdiWeatherSnowy",
    "mdiWeatherPartlyCloudy", "mdiWeatherNight", "mdiUmbrella",
    "mdiSunWireless", "mdiMoonWaningCrescent",
  ],
  "People & Devices": [
    "mdiAccount", "mdiAccountGroup", "mdiCellphone", "mdiTablet",
    "mdiLaptop", "mdiDevices", "mdiRouter", "mdiAccessPoint",
    "mdiCarConnected", "mdiBike",
  ],
};

// Build flat list of all categorized icons (deduplicated)
const ALL_CATEGORIZED_ICONS = [...new Set(Object.values(ICON_CATEGORIES).flat())];

interface MdiIconPickerProps {
  value?: string; // Current icon in HA format (mdi:icon-name)
  onChange: (icon: string) => void; // Returns icon in HA format
  onClose?: () => void;
  className?: string;
}

export function MdiIconPicker({ value, onChange, onClose, className }: MdiIconPickerProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Filter icons based on search
  const filteredIcons = useMemo(() => {
    if (!search.trim()) {
      return activeCategory ? ICON_CATEGORIES[activeCategory] || [] : ALL_CATEGORIZED_ICONS;
    }

    const searchLower = search.toLowerCase();

    // Search through all MDI icons
    const allMdiIcons = Object.keys(mdiIcons).filter(
      key => key.startsWith("mdi") && typeof (mdiIcons as Record<string, unknown>)[key] === "string"
    );

    return allMdiIcons.filter(iconName => {
      const haName = toHaIconName(iconName);
      return haName.includes(searchLower) || iconName.toLowerCase().includes(searchLower);
    }).slice(0, 100); // Limit results for performance
  }, [search, activeCategory]);

  const handleSelect = useCallback((mdiName: string) => {
    const haIconName = `mdi:${toHaIconName(mdiName)}`;
    onChange(haIconName);
  }, [onChange]);

  const currentIconPath = useMemo(() => {
    if (!value) return null;
    return getIconPath(value);
  }, [value]);

  return (
    <div className={cn(
      "bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-transparent rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] overflow-hidden",
      "w-full max-w-md",
      className
    )}>
      {/* Header */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-text-primary">Select Icon</h3>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-bg-secondary text-text-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Current selection */}
        {value && currentIconPath && (
          <div className="flex items-center gap-2 mb-3 p-2 bg-bg-secondary rounded-lg">
            <MdiIcon path={currentIconPath} size={24} className="text-accent" />
            <span className="text-sm text-text-secondary font-mono">{value}</span>
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search icons..."
            className="w-full pl-10 pr-4 py-2 border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] rounded-lg
                       text-text-primary placeholder:text-text-secondary text-sm
                       focus:outline-none focus:ring-1 focus:ring-accent/50"
          />
        </div>
      </div>

      {/* Categories */}
      {!search && (
        <div className="flex flex-wrap gap-1 p-2 bg-black/[0.03] dark:bg-white/[0.03]">
          <button
            onClick={() => setActiveCategory(null)}
            className={cn(
              "px-2 py-1 text-xs rounded-md transition-colors",
              activeCategory === null
                ? "bg-accent text-white"
                : "text-text-secondary hover:bg-bg-secondary"
            )}
          >
            All
          </button>
          {Object.keys(ICON_CATEGORIES).map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={cn(
                "px-2 py-1 text-xs rounded-md transition-colors",
                activeCategory === category
                  ? "bg-accent text-white"
                  : "text-text-secondary hover:bg-bg-secondary"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* Icon Grid */}
      <div className="p-3 max-h-64 overflow-y-auto">
        <div className="grid grid-cols-8 gap-1">
          {filteredIcons.map((iconName) => {
            const path = (mdiIcons as Record<string, string>)[iconName];
            if (!path || typeof path !== "string") return null;

            const haName = `mdi:${toHaIconName(iconName)}`;
            const isSelected = value === haName;

            return (
              <button
                key={iconName}
                onClick={() => handleSelect(iconName)}
                title={haName}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  isSelected
                    ? "bg-accent text-white"
                    : "hover:bg-bg-secondary text-text-secondary hover:text-text-primary"
                )}
              >
                <MdiIcon path={path} size={20} />
              </button>
            );
          })}
        </div>

        {filteredIcons.length === 0 && (
          <div className="text-center py-8 text-text-secondary text-sm">
            No icons found
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 bg-black/[0.02] dark:bg-white/[0.02]">
        <p className="text-xs text-text-secondary text-center">
          {filteredIcons.length} icons • Click to select
        </p>
      </div>
    </div>
  );
}

export default MdiIconPicker;

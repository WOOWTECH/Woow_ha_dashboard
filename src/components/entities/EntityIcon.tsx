"use client";

import React, { useMemo, memo } from "react";
import {
  // Light
  mdiLightbulb,
  mdiLightbulbOff,
  // Switch
  mdiToggleSwitch,
  mdiToggleSwitchOff,
  // Climate
  mdiThermostat,
  // Media Player
  mdiCast,
  mdiCastConnected,
  mdiTelevision,
  mdiSpeaker,
  // Sensors
  mdiEye,
  mdiThermometer,
  mdiWaterPercent,
  mdiGauge,
  mdiFlash,
  mdiLightningBolt,
  mdiBattery,
  mdiBrightness5,
  mdiWater,
  mdiSmoke,
  mdiGasCylinder,
  mdiSineWave,
  mdiMolecule,
  mdiMoleculeCo2,
  mdiWeatherWindy,
  mdiSignal,
  // Binary Sensors
  mdiDoorOpen,
  mdiDoorClosed,
  mdiWindowOpenVariant,
  mdiWindowClosedVariant,
  mdiMotionSensor,
  mdiHomeAccount,
  mdiGarageOpenVariant,
  mdiGarageVariant,
  // Scene/Script/Automation
  mdiPalette,
  mdiScriptText,
  mdiRobot,
  // Lock
  mdiLockOpen,
  mdiLock,
  // Cover
  mdiBlinds,
  mdiBlindsOpen,
  mdiCurtains,
  mdiCurtainsClosed,
  mdiGarage,
  mdiGarageOpen,
  mdiGate,
  mdiGateOpen,
  mdiWindowShutter,
  mdiWindowShutterOpen,
  mdiRollerShade,
  mdiRollerShadeClosed,
  mdiAwning,
  mdiAwningOutline,
  // Other domains
  mdiSunWireless,
  mdiFan,
  mdiAccount,
  mdiAccountArrowRight,
  mdiWeatherPartlyCloudy,
  mdiCameraOutline,
  mdiRobotVacuum,
  mdiCounter,
  mdiCalendar,
  mdiFormTextbox,
  mdiRayVertex,
  mdiFormatListBulleted,
  mdiButtonPointer,
  mdiAlertCircle,
  mdiUpdate,
  mdiTimerOutline,
  mdiWaterBoiler,
  mdiPower,
  mdiBell,
  mdiBookmark,
  mdiMapMarkerRadius,
  mdiGoogleCirclesCommunities,
  mdiClipboardList,
  mdiBullhorn,
  mdiRobotMower,
  mdiHeatWave,
  mdiSnowflake,
  mdiWaterPump,
  mdiValve,
  mdiSpeakerMessage,
  mdiHomeImportOutline,
  mdiHomeExportOutline,
} from "@mdi/js";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { cn } from "@/lib/utils/cn";
import { isUnavailableState } from "@/lib/utils/stateUtils";
import type { HassEntity } from "@/types/ha";

interface EntityIconProps {
  entity: HassEntity;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: 16,
  md: 20,
  lg: 24,
};

export const EntityIcon = memo(function EntityIcon({
  entity,
  className,
  size = "md"
}: EntityIconProps) {
  const { iconPath, colorClass } = useMemo(() => {
    const domain = entity.entity_id.split(".")[0];
    const state = entity.state;
    const isOn = state === "on";
    const isActive = ["on", "playing", "home", "open", "unlocked", "above_horizon"].includes(state);
    const deviceClass = entity.attributes.device_class as string | undefined;

    return {
      iconPath: getIconPath(domain, deviceClass, isOn, isActive, state),
      colorClass: getColorClass(domain, isActive, state, deviceClass),
    };
  }, [entity.entity_id, entity.state, entity.attributes.device_class]);

  return (
    <MdiIcon
      path={iconPath}
      size={SIZE_MAP[size]}
      className={cn(colorClass, className)}
    />
  );
});

function getIconPath(
  domain: string,
  deviceClass: string | undefined,
  isOn: boolean,
  isActive: boolean,
  state: string
): string {
  switch (domain) {
    case "light":
      return isOn ? mdiLightbulb : mdiLightbulbOff;

    case "switch":
      return isOn ? mdiToggleSwitch : mdiToggleSwitchOff;

    case "input_boolean":
      return isOn ? mdiToggleSwitch : mdiToggleSwitchOff;

    case "climate":
      return getClimateIcon(state);

    case "media_player":
      return getMediaPlayerIcon(deviceClass, isActive);

    case "sensor":
      return getSensorIcon(deviceClass);

    case "binary_sensor":
      return getBinarySensorIcon(deviceClass, isActive);

    case "scene":
      return mdiPalette;

    case "script":
      return mdiScriptText;

    case "automation":
      return mdiRobot;

    case "cover":
      return getCoverIcon(deviceClass, isActive, state);

    case "lock":
      return isActive ? mdiLockOpen : mdiLock;

    case "sun":
      return mdiSunWireless;

    case "person":
      return isActive ? mdiAccount : mdiAccountArrowRight;

    case "device_tracker":
      return mdiAccount;

    case "fan":
      return mdiFan;

    case "weather":
      return mdiWeatherPartlyCloudy;

    case "camera":
      return mdiCameraOutline;

    case "vacuum":
      return mdiRobotVacuum;

    case "lawn_mower":
      return mdiRobotMower;

    case "counter":
      return mdiCounter;

    case "input_datetime":
    case "calendar":
    case "date":
      return mdiCalendar;

    case "input_text":
    case "text":
      return mdiFormTextbox;

    case "input_number":
    case "number":
      return mdiRayVertex;

    case "input_select":
    case "select":
      return mdiFormatListBulleted;

    case "input_button":
    case "button":
      return mdiButtonPointer;

    case "alert":
      return mdiAlertCircle;

    case "update":
      return mdiUpdate;

    case "timer":
      return mdiTimerOutline;

    case "water_heater":
      return mdiWaterBoiler;

    case "siren":
      return mdiBullhorn;

    case "notify":
      return mdiBell;

    case "zone":
      return mdiMapMarkerRadius;

    case "group":
      return mdiGoogleCirclesCommunities;

    case "todo":
      return mdiClipboardList;

    case "valve":
      return mdiValve;

    case "humidifier":
      return mdiWaterPercent;

    case "tts":
      return mdiSpeakerMessage;

    default:
      return mdiBookmark;
  }
}

function getClimateIcon(state: string): string {
  switch (state) {
    case "heat":
    case "heating":
      return mdiHeatWave;
    case "cool":
    case "cooling":
      return mdiSnowflake;
    default:
      return mdiThermostat;
  }
}

function getMediaPlayerIcon(deviceClass: string | undefined, isActive: boolean): string {
  switch (deviceClass) {
    case "tv":
      return mdiTelevision;
    case "speaker":
      return mdiSpeaker;
    case "receiver":
      return mdiSpeaker;
    default:
      return isActive ? mdiCastConnected : mdiCast;
  }
}

function getSensorIcon(deviceClass: string | undefined): string {
  switch (deviceClass) {
    case "temperature":
      return mdiThermometer;
    case "humidity":
      return mdiWaterPercent;
    case "pressure":
    case "atmospheric_pressure":
      return mdiGauge;
    case "power":
      return mdiFlash;
    case "energy":
      return mdiLightningBolt;
    case "current":
      return mdiFlash;
    case "voltage":
      return mdiSineWave;
    case "battery":
      return mdiBattery;
    case "illuminance":
      return mdiBrightness5;
    case "moisture":
      return mdiWater;
    case "gas":
    case "carbon_monoxide":
      return mdiGasCylinder;
    case "carbon_dioxide":
    case "co2":
      return mdiMoleculeCo2;
    case "pm25":
    case "pm10":
    case "aqi":
      return mdiMolecule;
    case "wind_speed":
      return mdiWeatherWindy;
    case "signal_strength":
    case "distance":
      return mdiSignal;
    default:
      return mdiEye;
  }
}

function getBinarySensorIcon(deviceClass: string | undefined, isActive: boolean): string {
  switch (deviceClass) {
    case "door":
      return isActive ? mdiDoorOpen : mdiDoorClosed;
    case "window":
      return isActive ? mdiWindowOpenVariant : mdiWindowClosedVariant;
    case "garage_door":
      return isActive ? mdiGarageOpenVariant : mdiGarageVariant;
    case "motion":
      return mdiMotionSensor;
    case "occupancy":
    case "presence":
      return isActive ? mdiHomeAccount : mdiHomeAccount;
    case "moisture":
      return mdiWater;
    case "smoke":
      return mdiSmoke;
    case "gas":
    case "carbon_monoxide":
      return mdiGasCylinder;
    case "opening":
      return isActive ? mdiHomeExportOutline : mdiHomeImportOutline;
    default:
      return mdiEye;
  }
}

function getCoverIcon(deviceClass: string | undefined, isActive: boolean, state: string): string {
  const isOpen = isActive || state === "open" || state === "opening";

  switch (deviceClass) {
    case "garage":
      return isOpen ? mdiGarageOpen : mdiGarage;
    case "gate":
      return isOpen ? mdiGateOpen : mdiGate;
    case "blind":
      return isOpen ? mdiBlindsOpen : mdiBlinds;
    case "shade":
      return isOpen ? mdiRollerShade : mdiRollerShadeClosed;
    case "shutter":
      return isOpen ? mdiWindowShutterOpen : mdiWindowShutter;
    case "curtain":
      return isOpen ? mdiCurtains : mdiCurtainsClosed;
    case "awning":
      return isOpen ? mdiAwning : mdiAwningOutline;
    case "door":
      return isOpen ? mdiDoorOpen : mdiDoorClosed;
    case "window":
      return isOpen ? mdiWindowOpenVariant : mdiWindowClosedVariant;
    default:
      return isOpen ? mdiWindowShutterOpen : mdiWindowShutter;
  }
}

function getColorClass(domain: string, isActive: boolean, state: string, deviceClass?: string): string {
  if (isUnavailableState(state)) return "text-text-secondary opacity-50";

  switch (domain) {
    case "light":
      return isActive ? "text-amber-400" : "text-text-secondary";
    case "switch":
    case "input_boolean":
      return isActive ? "text-amber-400" : "text-text-secondary";
    case "climate":
      if (state === "heat" || state === "heating") return "text-orange-500";
      if (state === "cool" || state === "cooling") return "text-blue-500";
      return "text-text-secondary";
    case "media_player":
      return isActive ? "text-blue-500" : "text-text-secondary";
    case "camera":
      return "text-text-secondary";
    case "binary_sensor":
      if (deviceClass === "door" || deviceClass === "window" || deviceClass === "garage_door") {
        return isActive ? "text-amber-400" : "text-text-secondary";
      }
      if (deviceClass === "motion" || deviceClass === "occupancy" || deviceClass === "presence") {
        return isActive ? "text-blue-500" : "text-text-secondary";
      }
      if (deviceClass === "smoke" || deviceClass === "gas" || deviceClass === "carbon_monoxide") {
        return isActive ? "text-red-500" : "text-text-secondary";
      }
      return isActive ? "text-amber-400" : "text-text-secondary";
    case "sensor":
      return "text-text-secondary";
    case "person":
    case "device_tracker":
      return isActive ? "text-blue-500" : "text-text-secondary";
    case "scene":
      return "text-orange-500";
    case "script":
      return "text-blue-500";
    case "automation":
      return isActive ? "text-amber-500" : "text-text-secondary";
    case "cover":
      return isActive ? "text-purple-500" : "text-text-secondary";
    case "lock":
      return isActive ? "text-red-500" : "text-green-500";
    case "sun":
      return isActive ? "text-amber-400" : "text-blue-900";
    case "weather":
      return "text-sky-500";
    case "fan":
      return isActive ? "text-cyan-500" : "text-text-secondary";
    case "vacuum":
    case "lawn_mower":
      return isActive ? "text-teal-500" : "text-text-secondary";
    case "update":
      return "text-orange-500";
    case "alert":
    case "siren":
      return isActive ? "text-red-500" : "text-text-secondary";
    default:
      return "text-text-secondary";
  }
}

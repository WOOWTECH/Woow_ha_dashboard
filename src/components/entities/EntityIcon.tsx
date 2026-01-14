"use client";

import React, { useMemo, memo } from "react";
import {
  Lightbulb,
  LightbulbOff,
  ToggleRight,
  ToggleLeft,
  Thermometer,
  Speaker,
  Activity,
  Eye,
  EyeOff,
  DoorOpen,
  DoorClosed,
  Droplets,
  Zap,
  Battery,
  Gauge,
  Film,
  FileCode,
  Play,
  Home,
  Sun,
  Wind,
  Lock,
  Unlock,
  Power,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { isUnavailableState } from "@/lib/utils/stateUtils";
import type { HassEntity } from "@/types/ha";

interface EntityIconProps {
  entity: HassEntity;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export const EntityIcon = memo(function EntityIcon({ entity, className, size = "md" }: EntityIconProps) {
  const { Icon, colorClass } = useMemo(() => {
    const domain = entity.entity_id.split(".")[0];
    const isOn = entity.state === "on";
    const isActive = ["on", "playing", "home", "open", "unlocked"].includes(entity.state);
    const deviceClass = entity.attributes.device_class as string | undefined;

    return {
      Icon: getIcon(domain, deviceClass, isOn, isActive),
      colorClass: getColorClass(domain, isActive, entity.state),
    };
  }, [entity.entity_id, entity.state, entity.attributes.device_class]);

  const sizeClass = SIZE_CLASSES[size];

  return <Icon className={cn(sizeClass, colorClass, className)} />;
});

function getIcon(
  domain: string,
  deviceClass: string | undefined,
  isOn: boolean,
  isActive: boolean
): React.ComponentType<{ className?: string }> {
  switch (domain) {
    case "light":
      return isOn ? Lightbulb : LightbulbOff;
    case "switch":
      return isOn ? ToggleRight : ToggleLeft;
    case "climate":
      return Thermometer;
    case "media_player":
      return Speaker;
    case "sensor":
      return getSensorIcon(deviceClass);
    case "binary_sensor":
      return getBinarySensorIcon(deviceClass, isActive);
    case "scene":
      return Film;
    case "script":
      return FileCode;
    case "automation":
      return Zap;
    case "cover":
      return isActive ? DoorOpen : DoorClosed;
    case "lock":
      return isActive ? Unlock : Lock;
    case "sun":
      return Sun;
    case "person":
    case "device_tracker":
      return Home;
    case "fan":
      return Wind;
    default:
      return Power;
  }
}

function getSensorIcon(deviceClass: string | undefined): React.ComponentType<{ className?: string }> {
  switch (deviceClass) {
    case "temperature":
      return Thermometer;
    case "humidity":
      return Droplets;
    case "pressure":
      return Gauge;
    case "power":
    case "energy":
    case "voltage":
    case "current":
      return Zap;
    case "battery":
      return Battery;
    default:
      return Activity;
  }
}

function getBinarySensorIcon(
  deviceClass: string | undefined,
  isActive: boolean
): React.ComponentType<{ className?: string }> {
  switch (deviceClass) {
    case "door":
    case "window":
    case "garage_door":
      return isActive ? DoorOpen : DoorClosed;
    case "motion":
    case "occupancy":
    case "presence":
      return isActive ? Eye : EyeOff;
    case "moisture":
      return Droplets;
    default:
      return isActive ? Eye : EyeOff;
  }
}

function getColorClass(domain: string, isActive: boolean, state: string): string {
  if (isUnavailableState(state)) return "text-yellow-500";

  switch (domain) {
    case "light":
      return isActive ? "text-yellow-500" : "text-text-secondary";
    case "switch":
      return isActive ? "text-accent" : "text-text-secondary";
    case "climate":
      if (state === "heat") return "text-orange-500";
      if (state === "cool") return "text-blue-500";
      return "text-text-secondary";
    case "media_player":
      return isActive ? "text-accent" : "text-text-secondary";
    case "binary_sensor":
      return isActive ? "text-accent" : "text-text-secondary";
    case "scene":
    case "script":
    case "automation":
      return "text-accent";
    default:
      return "text-text-secondary";
  }
}

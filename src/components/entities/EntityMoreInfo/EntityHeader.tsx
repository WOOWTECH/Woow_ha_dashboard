"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import type { EntityRegistryEntry } from "@/stores/types";
import { EntityIcon } from "../EntityIcon";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils/cn";

interface EntityHeaderProps {
  entity: HassEntity;
  registryEntry?: EntityRegistryEntry;
  className?: string;
}

export function EntityHeader({ entity, registryEntry, className }: EntityHeaderProps) {
  const domain = entity.entity_id.split(".")[0];
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;
  const isUnavailable = entity.state === "unavailable";
  const isUnknown = entity.state === "unknown";

  const stateDisplay = getStateDisplay(entity);
  const lastChanged = formatDistanceToNow(new Date(entity.last_changed), { addSuffix: true });

  return (
    <div className={cn("flex items-start gap-4", className)}>
      {/* Icon */}
      <div
        className={cn(
          "p-3 rounded-xl",
          isUnavailable || isUnknown ? "bg-yellow-500/20" : "bg-accent/20"
        )}
      >
        <EntityIcon entity={entity} size="lg" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h2 className="text-xl font-semibold text-text-primary truncate">
          {friendlyName}
        </h2>

        <div className="flex items-center gap-2 mt-1">
          <span
            className={cn(
              "text-lg font-medium",
              isUnavailable && "text-yellow-500",
              isUnknown && "text-text-secondary",
              !isUnavailable && !isUnknown && "text-text-primary"
            )}
          >
            {stateDisplay}
          </span>

          {registryEntry?.disabled_by && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-500">
              Disabled
            </span>
          )}

          {registryEntry?.hidden_by && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-500">
              Hidden
            </span>
          )}
        </div>

        <p className="text-sm text-text-secondary mt-1">
          Changed {lastChanged}
        </p>

        {registryEntry?.entity_category && (
          <p className="text-xs text-text-secondary mt-1 capitalize">
            {registryEntry.entity_category} entity
          </p>
        )}
      </div>
    </div>
  );
}

function getStateDisplay(entity: HassEntity): string {
  const domain = entity.entity_id.split(".")[0];
  const state = entity.state;
  const attrs = entity.attributes;

  if (state === "unavailable") return "Unavailable";
  if (state === "unknown") return "Unknown";

  switch (domain) {
    case "light":
      if (state === "on" && attrs.brightness) {
        const percent = Math.round((attrs.brightness as number) / 255 * 100);
        return `On · ${percent}%`;
      }
      return state === "on" ? "On" : "Off";

    case "climate":
      if (attrs.current_temperature !== undefined) {
        const unit = attrs.unit_of_measurement || "°C";
        const current = attrs.current_temperature;
        const target = attrs.temperature;
        if (target !== undefined) {
          return `${current}${unit} → ${target}${unit}`;
        }
        return `${current}${unit}`;
      }
      return state.charAt(0).toUpperCase() + state.slice(1);

    case "media_player":
      if (state === "playing" && attrs.media_title) {
        return `Playing: ${attrs.media_title}`;
      }
      return state.charAt(0).toUpperCase() + state.slice(1);

    case "sensor":
      const unit = attrs.unit_of_measurement || "";
      return `${state}${unit ? ` ${unit}` : ""}`;

    case "binary_sensor":
      const deviceClass = attrs.device_class as string | undefined;
      return getBinarySensorLabel(deviceClass, state === "on");

    case "cover":
      if (state === "open" && attrs.current_position !== undefined) {
        return `Open · ${attrs.current_position}%`;
      }
      return state.charAt(0).toUpperCase() + state.slice(1);

    case "fan":
      if (state === "on" && attrs.percentage !== undefined) {
        return `On · ${attrs.percentage}%`;
      }
      return state === "on" ? "On" : "Off";

    case "lock":
      return state === "locked" ? "Locked" : state === "unlocked" ? "Unlocked" : state;

    case "vacuum":
      return state.charAt(0).toUpperCase() + state.slice(1).replace(/_/g, " ");

    default:
      return state.charAt(0).toUpperCase() + state.slice(1);
  }
}

function getBinarySensorLabel(deviceClass: string | undefined, isOn: boolean): string {
  switch (deviceClass) {
    case "door":
    case "window":
    case "garage_door":
      return isOn ? "Open" : "Closed";
    case "motion":
    case "occupancy":
    case "presence":
      return isOn ? "Detected" : "Clear";
    case "moisture":
    case "water":
      return isOn ? "Wet" : "Dry";
    case "connectivity":
      return isOn ? "Connected" : "Disconnected";
    case "problem":
    case "tamper":
      return isOn ? "Problem" : "OK";
    case "smoke":
    case "gas":
    case "co":
      return isOn ? "Detected" : "Clear";
    case "battery":
    case "battery_charging":
      return isOn ? "Low" : "Normal";
    case "plug":
    case "power":
      return isOn ? "Plugged In" : "Unplugged";
    case "running":
      return isOn ? "Running" : "Stopped";
    case "safety":
    case "lock":
      return isOn ? "Unsafe" : "Safe";
    default:
      return isOn ? "On" : "Off";
  }
}

"use client";

import React, { useState, memo } from "react";
import type { HassEntity } from "@/types/ha";
import { Card, CardHeader, CardTitle, CardSubtitle, CardFooter, StatusDot } from "@/components/ui";
import { EntityIcon } from "./EntityIcon";
import { useEntityHighlight } from "@/hooks/useEntityHighlight";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useEntityArea } from "@/hooks/useRegistry";
import { useUIStore } from "@/stores";
import { cn } from "@/lib/utils/cn";
import { Power, MapPin } from "lucide-react";
import { isUnavailableState } from "@/lib/utils/stateUtils";

interface EntityCardProps {
  entity: HassEntity;
  onClick?: () => void;
  showArea?: boolean;
  compact?: boolean;
}

export const EntityCard = memo(function EntityCard({ entity, onClick, showArea = false, compact = false }: EntityCardProps) {
  const { callService } = useHomeAssistant();
  const openEntityModal = useUIStore((s) => s.openEntityModal);
  const highlight = useEntityHighlight(entity);
  const [isUpdating, setIsUpdating] = useState(false);
  const area = useEntityArea(entity.entity_id);

  const domain = entity.entity_id.split(".")[0];
  const isOn = entity.state === "on";
  const isUnavailable = isUnavailableState(entity.state);
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;

  // Determine if entity is toggleable
  const isToggleable = ["light", "switch", "fan", "input_boolean", "automation"].includes(domain);

  // Handle toggle action (separate from card click)
  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click from firing

    if (isToggleable && !isUnavailable && !isUpdating) {
      setIsUpdating(true);
      try {
        await callService(domain, "toggle", {}, { entity_id: entity.entity_id });
      } catch (error) {
        console.error("Failed to toggle entity:", error);
      } finally {
        setTimeout(() => setIsUpdating(false), 500);
      }
    }
  };

  // Handle card click (opens modal)
  const handleCardClick = () => {
    if (onClick) {
      onClick();
      return;
    }

    // Open entity details modal
    openEntityModal(entity.entity_id);
  };

  const stateDisplay = getStateDisplay(entity);

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 w-full p-2 rounded-lg transition-all",
          "hover:bg-bg-secondary",
          highlight && "ring-2 ring-accent animate-pulse-glow",
          isUpdating && "opacity-70"
        )}
      >
        <button onClick={handleCardClick} className="flex items-center gap-3 flex-1 text-left">
          <EntityIcon entity={entity} size="sm" />
          <div className="flex-1 min-w-0">
            <span className="text-sm truncate text-text-primary block">{friendlyName}</span>
            {showArea && area && (
              <span className="text-xs text-text-secondary flex items-center gap-1">
                <MapPin className="w-2.5 h-2.5" />
                {area.name}
              </span>
            )}
          </div>
          <span className="text-xs text-text-secondary">{stateDisplay}</span>
        </button>
        {isToggleable && !isUnavailable && (
          <button
            onClick={handleToggle}
            disabled={isUpdating}
            className={cn(
              "p-1.5 rounded-full transition-all",
              isOn
                ? "bg-accent text-white hover:bg-accent/80"
                : "bg-bg-secondary text-text-secondary hover:bg-bg-secondary/80",
              isUpdating && "animate-pulse"
            )}
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <Card
      interactive={!!onClick}
      active={isOn}
      unavailable={isUnavailable}
      onClick={handleCardClick}
      className={cn(
        highlight && "ring-2 ring-accent animate-pulse-glow",
        isUpdating && "opacity-70"
      )}
    >
      <CardHeader>
        <div className="flex items-center gap-2">
          <EntityIcon entity={entity} />
          <CardTitle>{friendlyName}</CardTitle>
        </div>
        <div className="flex items-center gap-2">
          {isToggleable && !isUnavailable && (
            <button
              onClick={handleToggle}
              disabled={isUpdating}
              className={cn(
                "p-2 rounded-full transition-all",
                isOn
                  ? "bg-accent text-white hover:bg-accent/80"
                  : "bg-bg-secondary text-text-secondary hover:bg-bg-secondary/80",
                isUpdating && "animate-pulse"
              )}
              title={isOn ? "Turn off" : "Turn on"}
            >
              <Power className="w-4 h-4" />
            </button>
          )}
          <StatusDot status={isUnavailable ? "unavailable" : isOn ? "on" : "off"} />
        </div>
      </CardHeader>

      <CardSubtitle>
        {showArea && area ? (
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {area.name}
          </span>
        ) : (
          entity.entity_id
        )}
      </CardSubtitle>

      <CardFooter>
        {isUnavailable ? (
          <span className="text-yellow-500">Unavailable</span>
        ) : (
          <span>{stateDisplay}</span>
        )}
      </CardFooter>
    </Card>
  );
});

function getStateDisplay(entity: HassEntity): string {
  const domain = entity.entity_id.split(".")[0];
  const state = entity.state;
  const attrs = entity.attributes;

  switch (domain) {
    case "light":
      if (state === "on" && attrs.brightness) {
        const percent = Math.round((attrs.brightness as number) / 255 * 100);
        return `On • ${percent}%`;
      }
      return state === "on" ? "On" : "Off";

    case "climate":
      if (attrs.current_temperature) {
        const unit = attrs.unit_of_measurement || "°C";
        return `${attrs.current_temperature}${unit}`;
      }
      return state;

    case "media_player":
      if (state === "playing" && attrs.media_title) {
        return attrs.media_title as string;
      }
      return state.charAt(0).toUpperCase() + state.slice(1);

    case "sensor":
      const unit = attrs.unit_of_measurement || "";
      return `${state}${unit ? ` ${unit}` : ""}`;

    case "binary_sensor":
      const deviceClass = attrs.device_class as string | undefined;
      return getBinarySensorStateLabel(deviceClass, state === "on");

    case "cover":
      if (state === "open" && attrs.current_position !== undefined) {
        return `Open • ${attrs.current_position}%`;
      }
      return state.charAt(0).toUpperCase() + state.slice(1);

    default:
      return state.charAt(0).toUpperCase() + state.slice(1);
  }
}

function getBinarySensorStateLabel(deviceClass: string | undefined, isOn: boolean): string {
  switch (deviceClass) {
    case "door":
    case "window":
    case "garage_door":
      return isOn ? "Open" : "Closed";
    case "motion":
    case "occupancy":
      return isOn ? "Detected" : "Clear";
    case "moisture":
      return isOn ? "Wet" : "Dry";
    case "connectivity":
      return isOn ? "Connected" : "Disconnected";
    case "problem":
      return isOn ? "Problem" : "OK";
    default:
      return isOn ? "On" : "Off";
  }
}

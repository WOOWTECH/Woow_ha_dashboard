"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardFooter,
  StatusDot,
} from "@/components/ui";
import {
  DoorOpen,
  DoorClosed,
  Eye,
  EyeOff,
  Droplets,
  Flame,
  Shield,
  ShieldAlert,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { EntityLabels } from "@/components/labels";
import { useRegistryStore } from "@/stores/registryStore";

interface BinarySensorCardProps {
  entity: HassEntity;
}

const deviceClassConfig: Record<
  string,
  { onIcon: React.ReactNode; offIcon: React.ReactNode; onLabel: string; offLabel: string }
> = {
  door: {
    onIcon: <DoorOpen className="w-5 h-5 text-orange-500" />,
    offIcon: <DoorClosed className="w-5 h-5 text-green-500" />,
    onLabel: "Open",
    offLabel: "Closed",
  },
  window: {
    onIcon: <DoorOpen className="w-5 h-5 text-orange-500" />,
    offIcon: <DoorClosed className="w-5 h-5 text-green-500" />,
    onLabel: "Open",
    offLabel: "Closed",
  },
  motion: {
    onIcon: <Eye className="w-5 h-5 text-accent" />,
    offIcon: <EyeOff className="w-5 h-5 text-text-secondary" />,
    onLabel: "Detected",
    offLabel: "Clear",
  },
  occupancy: {
    onIcon: <Eye className="w-5 h-5 text-accent" />,
    offIcon: <EyeOff className="w-5 h-5 text-text-secondary" />,
    onLabel: "Occupied",
    offLabel: "Clear",
  },
  moisture: {
    onIcon: <Droplets className="w-5 h-5 text-blue-500" />,
    offIcon: <Droplets className="w-5 h-5 text-text-secondary" />,
    onLabel: "Wet",
    offLabel: "Dry",
  },
  smoke: {
    onIcon: <Flame className="w-5 h-5 text-red-500" />,
    offIcon: <Flame className="w-5 h-5 text-text-secondary" />,
    onLabel: "Detected",
    offLabel: "Clear",
  },
  safety: {
    onIcon: <ShieldAlert className="w-5 h-5 text-red-500" />,
    offIcon: <Shield className="w-5 h-5 text-green-500" />,
    onLabel: "Unsafe",
    offLabel: "Safe",
  },
  connectivity: {
    onIcon: <Wifi className="w-5 h-5 text-green-500" />,
    offIcon: <WifiOff className="w-5 h-5 text-text-secondary" />,
    onLabel: "Connected",
    offLabel: "Disconnected",
  },
  problem: {
    onIcon: <AlertCircle className="w-5 h-5 text-red-500" />,
    offIcon: <CheckCircle className="w-5 h-5 text-green-500" />,
    onLabel: "Problem",
    offLabel: "OK",
  },
};

const defaultConfig = {
  onIcon: <CheckCircle className="w-5 h-5 text-accent" />,
  offIcon: <CheckCircle className="w-5 h-5 text-text-secondary" />,
  onLabel: "On",
  offLabel: "Off",
};

export function BinarySensorCard({ entity }: BinarySensorCardProps) {
  const entities = useRegistryStore((state) => state.entities);
  const registryEntry = entities.find((e) => e.entity_id === entity.entity_id);

  const isOn = entity.state === "on";
  const isUnavailable = entity.state === "unavailable";
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;
  const deviceClass = entity.attributes.device_class as string | undefined;

  const config = deviceClass ? deviceClassConfig[deviceClass] || defaultConfig : defaultConfig;

  return (
    <Card unavailable={isUnavailable}>
      <CardHeader>
        <div className="flex items-center gap-2">
          {isOn ? config.onIcon : config.offIcon}
          <CardTitle>{friendlyName}</CardTitle>
        </div>
        <StatusDot status={isUnavailable ? "unavailable" : isOn ? "on" : "off"} />
      </CardHeader>

      <CardSubtitle>{entity.entity_id}</CardSubtitle>

      {registryEntry?.labels && registryEntry.labels.length > 0 && (
        <div className="px-3 pb-1">
          <EntityLabels labelIds={registryEntry.labels} />
        </div>
      )}

      <CardFooter>
        {isUnavailable ? (
          <span className="text-yellow-500">Unavailable</span>
        ) : isOn ? (
          <span>{config.onLabel}</span>
        ) : (
          <span>{config.offLabel}</span>
        )}
      </CardFooter>
    </Card>
  );
}

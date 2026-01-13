"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardFooter,
} from "@/components/ui";
import {
  Thermometer,
  Droplets,
  Gauge,
  Zap,
  Battery,
  Activity,
} from "lucide-react";

interface SensorCardProps {
  entity: HassEntity;
}

const deviceClassIcons: Record<string, React.ReactNode> = {
  temperature: <Thermometer className="w-5 h-5 text-orange-500" />,
  humidity: <Droplets className="w-5 h-5 text-blue-500" />,
  pressure: <Gauge className="w-5 h-5 text-purple-500" />,
  power: <Zap className="w-5 h-5 text-yellow-500" />,
  energy: <Zap className="w-5 h-5 text-green-500" />,
  battery: <Battery className="w-5 h-5 text-green-500" />,
  voltage: <Activity className="w-5 h-5 text-red-500" />,
  current: <Activity className="w-5 h-5 text-blue-500" />,
};

export function SensorCard({ entity }: SensorCardProps) {
  const isUnavailable = entity.state === "unavailable" || entity.state === "unknown";
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;
  const unit = entity.attributes.unit_of_measurement || "";
  const deviceClass = entity.attributes.device_class as string | undefined;

  const icon = deviceClass
    ? deviceClassIcons[deviceClass] || <Activity className="w-5 h-5 text-text-secondary" />
    : <Activity className="w-5 h-5 text-text-secondary" />;

  const displayValue = isUnavailable
    ? "—"
    : `${entity.state}${unit ? ` ${unit}` : ""}`;

  return (
    <Card unavailable={isUnavailable}>
      <CardHeader>
        <div className="flex items-center gap-2">
          {icon}
          <CardTitle>{friendlyName}</CardTitle>
        </div>
      </CardHeader>

      <CardSubtitle>{entity.entity_id}</CardSubtitle>

      <CardFooter>
        {isUnavailable ? (
          <span className="text-yellow-500">Unavailable</span>
        ) : (
          <span className="text-lg font-semibold text-text-primary">
            {displayValue}
          </span>
        )}
      </CardFooter>
    </Card>
  );
}

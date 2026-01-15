"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardContent,
  CardFooter,
  Button,
} from "@/components/ui";
import { useClimate } from "../hooks/useClimate";
import { Thermometer, ChevronUp, ChevronDown, Wind, Snowflake, Flame, Power } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { isUnavailableState } from "@/lib/utils/stateUtils";
import { EntityLabels } from "@/components/labels";
import { useRegistryStore } from "@/stores/registryStore";

interface ClimateCardProps {
  entity: HassEntity;
}

const hvacModeIcons: Record<string, React.ReactNode> = {
  heat: <Flame className="w-4 h-4 text-orange-500" />,
  cool: <Snowflake className="w-4 h-4 text-blue-500" />,
  heat_cool: <Thermometer className="w-4 h-4 text-purple-500" />,
  auto: <Wind className="w-4 h-4 text-green-500" />,
  off: <Power className="w-4 h-4 text-text-secondary" />,
  fan_only: <Wind className="w-4 h-4 text-text-secondary" />,
  dry: <Wind className="w-4 h-4 text-yellow-500" />,
};

export function ClimateCard({ entity }: ClimateCardProps) {
  const { setTemperature } = useClimate();
  const [isUpdating, setIsUpdating] = useState(false);
  const entities = useRegistryStore((state) => state.entities);
  const registryEntry = entities.find((e) => e.entity_id === entity.entity_id);

  const isUnavailable = isUnavailableState(entity.state);
  const isOff = entity.state === "off";
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;

  const currentTemp = entity.attributes.current_temperature as number | undefined;
  const targetTemp = entity.attributes.temperature as number | undefined;
  const hvacAction = entity.attributes.hvac_action as string | undefined;
  const unit = entity.attributes.unit_of_measurement || "°C";

  const adjustTemp = async (delta: number) => {
    if (isUnavailable || targetTemp === undefined) return;
    setIsUpdating(true);
    try {
      await setTemperature(entity.entity_id, targetTemp + delta);
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const hvacIcon = hvacModeIcons[entity.state] || hvacModeIcons.off;

  return (
    <Card
      active={!isOff && !isUnavailable}
      unavailable={isUnavailable}
      className={cn(isUpdating && "animate-pulse")}
    >
      <CardHeader>
        <div className="flex items-center gap-2">
          {hvacIcon}
          <CardTitle>{friendlyName}</CardTitle>
        </div>
      </CardHeader>

      <CardSubtitle>{entity.entity_id}</CardSubtitle>

      {registryEntry?.labels && registryEntry.labels.length > 0 && (
        <div className="px-3 pb-1">
          <EntityLabels labelIds={registryEntry.labels} />
        </div>
      )}

      <CardContent>
        <div className="flex items-center justify-between">
          {/* Current temperature */}
          <div className="text-center">
            <p className="text-xs text-text-secondary mb-1">Current</p>
            <p className="text-2xl font-bold text-text-primary">
              {currentTemp !== undefined ? `${currentTemp}${unit}` : "—"}
            </p>
          </div>

          {/* Temperature controls */}
          {targetTemp !== undefined && !isUnavailable && !isOff && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => adjustTemp(-0.5)}
                disabled={isUpdating}
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
              <div className="text-center min-w-[60px]">
                <p className="text-xs text-text-secondary mb-1">Target</p>
                <p className="text-lg font-semibold text-accent">
                  {targetTemp}{unit}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => adjustTemp(0.5)}
                disabled={isUpdating}
              >
                <ChevronUp className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter>
        {isUnavailable ? (
          <span className="text-yellow-500">Unavailable</span>
        ) : (
          <>
            <span className="capitalize">{entity.state}</span>
            {hvacAction && hvacAction !== "idle" && (
              <>
                <span className="text-text-secondary">•</span>
                <span className="capitalize text-accent">{hvacAction}</span>
              </>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  );
}

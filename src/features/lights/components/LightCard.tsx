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
  Slider,
  StatusDot,
} from "@/components/ui";
import { useLights, getBrightnessPercent } from "../hooks/useLights";
import { Lightbulb, LightbulbOff } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface LightCardProps {
  entity: HassEntity;
}

export function LightCard({ entity }: LightCardProps) {
  const { toggle, setBrightness } = useLights();
  const [isUpdating, setIsUpdating] = useState(false);

  const isOn = entity.state === "on";
  const isUnavailable = entity.state === "unavailable";
  const brightness = getBrightnessPercent(entity);
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;

  // Check if light supports brightness
  const supportsBrightness =
    entity.attributes.supported_features !== undefined &&
    (entity.attributes.supported_features & 1) !== 0;

  const handleToggle = async () => {
    if (isUnavailable) return;
    setIsUpdating(true);
    try {
      await toggle(entity.entity_id);
    } finally {
      // Small delay to show feedback
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleBrightnessChange = (value: number) => {
    // Don't call service on every change, only on change end
  };

  const handleBrightnessChangeEnd = async (value: number) => {
    setIsUpdating(true);
    try {
      await setBrightness(entity.entity_id, value);
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <Card
      interactive
      active={isOn}
      unavailable={isUnavailable}
      onClick={handleToggle}
      className={cn(isUpdating && "animate-pulse")}
    >
      <CardHeader>
        <div className="flex items-center gap-2">
          {isOn ? (
            <Lightbulb className="w-5 h-5 text-yellow-500" />
          ) : (
            <LightbulbOff className="w-5 h-5 text-text-secondary" />
          )}
          <CardTitle>{friendlyName}</CardTitle>
        </div>
        <StatusDot status={isUnavailable ? "unavailable" : isOn ? "on" : "off"} />
      </CardHeader>

      <CardSubtitle>{entity.entity_id}</CardSubtitle>

      {supportsBrightness && isOn && !isUnavailable && (
        <CardContent>
          <div onClick={(e) => e.stopPropagation()}>
            <Slider
              value={brightness}
              onChange={handleBrightnessChange}
              onChangeEnd={handleBrightnessChangeEnd}
            />
          </div>
        </CardContent>
      )}

      <CardFooter>
        {isUnavailable ? (
          <span className="text-yellow-500">Unavailable</span>
        ) : isOn ? (
          <>
            <span>On</span>
            {supportsBrightness && (
              <>
                <span className="text-text-secondary">•</span>
                <span>{brightness}%</span>
              </>
            )}
          </>
        ) : (
          <span>Off</span>
        )}
      </CardFooter>
    </Card>
  );
}

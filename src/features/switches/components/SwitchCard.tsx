"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardFooter,
  StatusDot,
} from "@/components/ui";
import { useSwitches } from "../hooks/useSwitches";
import { ToggleRight, ToggleLeft } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SwitchCardProps {
  entity: HassEntity;
}

export function SwitchCard({ entity }: SwitchCardProps) {
  const { toggle } = useSwitches();
  const [isUpdating, setIsUpdating] = useState(false);

  const isOn = entity.state === "on";
  const isUnavailable = entity.state === "unavailable";
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;

  const handleToggle = async () => {
    if (isUnavailable) return;
    setIsUpdating(true);
    try {
      await toggle(entity.entity_id);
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
            <ToggleRight className="w-5 h-5 text-accent" />
          ) : (
            <ToggleLeft className="w-5 h-5 text-text-secondary" />
          )}
          <CardTitle>{friendlyName}</CardTitle>
        </div>
        <StatusDot status={isUnavailable ? "unavailable" : isOn ? "on" : "off"} />
      </CardHeader>

      <CardSubtitle>{entity.entity_id}</CardSubtitle>

      <CardFooter>
        {isUnavailable ? (
          <span className="text-yellow-500">Unavailable</span>
        ) : isOn ? (
          <span>On</span>
        ) : (
          <span>Off</span>
        )}
      </CardFooter>
    </Card>
  );
}

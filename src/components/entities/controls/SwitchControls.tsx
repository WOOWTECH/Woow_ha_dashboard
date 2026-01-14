"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Button } from "@/components/ui";
import { Power } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SwitchControlsProps {
  entity: HassEntity;
}

export function SwitchControls({ entity }: SwitchControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const domain = entity.entity_id.split(".")[0];
  const isOn = entity.state === "on";

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await callService(domain, "toggle", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      <div className="flex justify-center">
        <Button
          variant={isOn ? "primary" : "secondary"}
          onClick={handleToggle}
          disabled={isUpdating}
          className="w-full max-w-xs py-4"
        >
          <Power className="w-5 h-5 mr-2" />
          {isOn ? "Turn Off" : "Turn On"}
        </Button>
      </div>
    </div>
  );
}

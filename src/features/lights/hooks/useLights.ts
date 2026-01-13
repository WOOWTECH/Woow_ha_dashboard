"use client";

import { useMemo, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import type { HassEntity } from "@/types/ha";

export function useLights() {
  const { entities, callService } = useHomeAssistant();

  const lights = useMemo(() => {
    return Object.values(entities)
      .filter((e) => e.entity_id.startsWith("light."))
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [entities]);

  const toggle = useCallback(
    async (entityId: string) => {
      await callService("light", "toggle", {}, { entity_id: entityId });
    },
    [callService]
  );

  const turnOn = useCallback(
    async (entityId: string) => {
      await callService("light", "turn_on", {}, { entity_id: entityId });
    },
    [callService]
  );

  const turnOff = useCallback(
    async (entityId: string) => {
      await callService("light", "turn_off", {}, { entity_id: entityId });
    },
    [callService]
  );

  const setBrightness = useCallback(
    async (entityId: string, brightness: number) => {
      // brightness is 0-100 from slider, HA expects 0-255
      const haBrightness = Math.round((brightness / 100) * 255);
      await callService(
        "light",
        "turn_on",
        { brightness: haBrightness },
        { entity_id: entityId }
      );
    },
    [callService]
  );

  return {
    lights,
    toggle,
    turnOn,
    turnOff,
    setBrightness,
  };
}

// Helper to get brightness percentage from entity
export function getBrightnessPercent(entity: HassEntity): number {
  const brightness = entity.attributes.brightness as number | undefined;
  if (brightness === undefined) return 0;
  return Math.round((brightness / 255) * 100);
}

"use client";

import { useMemo, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";

export function useSwitches() {
  const { entities, callService } = useHomeAssistant();

  const switches = useMemo(() => {
    return Object.values(entities)
      .filter((e) => e.entity_id.startsWith("switch."))
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [entities]);

  const toggle = useCallback(
    async (entityId: string) => {
      await callService("switch", "toggle", {}, { entity_id: entityId });
    },
    [callService]
  );

  const turnOn = useCallback(
    async (entityId: string) => {
      await callService("switch", "turn_on", {}, { entity_id: entityId });
    },
    [callService]
  );

  const turnOff = useCallback(
    async (entityId: string) => {
      await callService("switch", "turn_off", {}, { entity_id: entityId });
    },
    [callService]
  );

  return {
    switches,
    toggle,
    turnOn,
    turnOff,
  };
}

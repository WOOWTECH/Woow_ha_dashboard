"use client";

import React from "react";
import type { HassEntity } from "home-assistant-js-websocket";
import { WoowLightEntityControls } from "@/features/lights/ui/WoowLightEntityControls";

interface LightControlsProps {
  entity: HassEntity;
}

/**
 * LightControls - Entry point for light entity controls
 *
 * Uses WoowLightEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 */
export function LightControls({ entity }: LightControlsProps) {
  return <WoowLightEntityControls entity={entity} />;
}

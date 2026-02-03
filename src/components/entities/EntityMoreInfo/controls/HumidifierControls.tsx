"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowHumidifierEntityControls } from "@/features/humidifiers/components/WoowHumidifierEntityControls";

interface HumidifierControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * HumidifierControls - Entry point for humidifier entity controls
 *
 * Uses WoowHumidifierEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports power toggle, target humidity control, and mode selection.
 */
export function HumidifierControls({ entity }: HumidifierControlsProps) {
  return <WoowHumidifierEntityControls entity={entity} />;
}

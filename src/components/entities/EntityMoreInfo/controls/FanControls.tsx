"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowFanEntityControls } from "@/features/fans/components/WoowFanEntityControls";

interface FanControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * FanControls - Entry point for fan entity controls
 *
 * Uses WoowFanEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports speed control, direction, oscillation, and preset modes.
 */
export function FanControls({ entity }: FanControlsProps) {
  return <WoowFanEntityControls entity={entity} />;
}

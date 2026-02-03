"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowSwitchEntityControls } from "@/features/switches/components/WoowSwitchEntityControls";

interface SwitchControlsProps {
  entity: HassEntity;
}

/**
 * SwitchControls - Entry point for switch entity controls
 *
 * Uses WoowSwitchEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports switch, input_boolean, and fan domains.
 */
export function SwitchControls({ entity }: SwitchControlsProps) {
  return <WoowSwitchEntityControls entity={entity} />;
}

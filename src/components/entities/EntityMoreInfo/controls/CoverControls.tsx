"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowCoverEntityControls } from "@/features/covers/components/WoowCoverEntityControls";

interface CoverControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * CoverControls - Entry point for cover entity controls
 *
 * Uses WoowCoverEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports blinds, curtains, garage doors, and other cover types.
 */
export function CoverControls({ entity }: CoverControlsProps) {
  return <WoowCoverEntityControls entity={entity} />;
}

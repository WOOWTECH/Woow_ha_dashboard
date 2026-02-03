"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowMediaPlayerEntityControls } from "@/features/media-player/components/WoowMediaPlayerEntityControls";

interface MediaPlayerControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * MediaPlayerControls - Entry point for media player entity controls
 *
 * Uses WoowMediaPlayerEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports playback controls, volume, seek, shuffle, repeat, source selection,
 * sound mode selection, and media browsing.
 */
export function MediaPlayerControls({ entity }: MediaPlayerControlsProps) {
  return <WoowMediaPlayerEntityControls entity={entity} />;
}

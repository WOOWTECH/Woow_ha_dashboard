"use client";

import { useMemo, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";

export function useMediaPlayer() {
  const { entities, callService } = useHomeAssistant();

  const mediaPlayers = useMemo(() => {
    return Object.values(entities)
      .filter((e) => e.entity_id.startsWith("media_player."))
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [entities]);

  const playPause = useCallback(
    async (entityId: string) => {
      await callService("media_player", "media_play_pause", {}, { entity_id: entityId });
    },
    [callService]
  );

  const setVolume = useCallback(
    async (entityId: string, volumeLevel: number) => {
      // volumeLevel is 0-100, HA expects 0-1
      await callService(
        "media_player",
        "volume_set",
        { volume_level: volumeLevel / 100 },
        { entity_id: entityId }
      );
    },
    [callService]
  );

  const volumeUp = useCallback(
    async (entityId: string) => {
      await callService("media_player", "volume_up", {}, { entity_id: entityId });
    },
    [callService]
  );

  const volumeDown = useCallback(
    async (entityId: string) => {
      await callService("media_player", "volume_down", {}, { entity_id: entityId });
    },
    [callService]
  );

  const toggleMute = useCallback(
    async (entityId: string) => {
      await callService("media_player", "volume_mute", { is_volume_muted: true }, { entity_id: entityId });
    },
    [callService]
  );

  return {
    mediaPlayers,
    playPause,
    setVolume,
    volumeUp,
    volumeDown,
    toggleMute,
  };
}

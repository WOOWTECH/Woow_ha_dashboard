"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardContent,
  CardFooter,
  Slider,
  Button,
} from "@/components/ui";
import { useMediaPlayer } from "../hooks/useMediaPlayer";
import {
  Speaker,
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface MediaPlayerCardProps {
  entity: HassEntity;
}

export function MediaPlayerCard({ entity }: MediaPlayerCardProps) {
  const { playPause, setVolume } = useMediaPlayer();
  const [isUpdating, setIsUpdating] = useState(false);

  const isUnavailable = entity.state === "unavailable";
  const isPlaying = entity.state === "playing";
  const isIdle = entity.state === "idle" || entity.state === "off";
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;

  const mediaTitle = entity.attributes.media_title as string | undefined;
  const mediaArtist = entity.attributes.media_artist as string | undefined;
  const volumeLevel = entity.attributes.volume_level as number | undefined;
  const isMuted = entity.attributes.is_volume_muted as boolean | undefined;

  const volumePercent = volumeLevel !== undefined ? Math.round(volumeLevel * 100) : 0;

  const handlePlayPause = async () => {
    if (isUnavailable) return;
    setIsUpdating(true);
    try {
      await playPause(entity.entity_id);
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleVolumeChange = (value: number) => {
    // Don't call service on every change
  };

  const handleVolumeChangeEnd = async (value: number) => {
    setIsUpdating(true);
    try {
      await setVolume(entity.entity_id, value);
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <Card
      active={isPlaying}
      unavailable={isUnavailable}
      className={cn(isUpdating && "animate-pulse")}
    >
      <CardHeader>
        <div className="flex items-center gap-2">
          <Speaker
            className={cn(
              "w-5 h-5",
              isPlaying ? "text-accent" : "text-text-secondary"
            )}
          />
          <CardTitle>{friendlyName}</CardTitle>
        </div>
      </CardHeader>

      <CardSubtitle>
        {mediaTitle ? (
          <span className="text-text-primary">
            {mediaTitle}
            {mediaArtist && (
              <span className="text-text-secondary"> - {mediaArtist}</span>
            )}
          </span>
        ) : (
          entity.entity_id
        )}
      </CardSubtitle>

      <CardContent>
        <div className="flex items-center gap-3">
          {/* Play/Pause button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePlayPause}
            disabled={isUnavailable}
            className="flex-shrink-0"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5" />
            )}
          </Button>

          {/* Volume slider */}
          {volumeLevel !== undefined && !isUnavailable && (
            <div className="flex-1 flex items-center gap-2">
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-text-secondary flex-shrink-0" />
              ) : (
                <Volume2 className="w-4 h-4 text-text-secondary flex-shrink-0" />
              )}
              <Slider
                value={volumePercent}
                onChange={handleVolumeChange}
                onChangeEnd={handleVolumeChangeEnd}
                disabled={isMuted}
              />
              <span className="text-xs text-text-secondary w-8 text-right">
                {volumePercent}%
              </span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter>
        {isUnavailable ? (
          <span className="text-yellow-500">Unavailable</span>
        ) : (
          <span className="capitalize">{entity.state}</span>
        )}
      </CardFooter>
    </Card>
  );
}

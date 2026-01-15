"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Slider, Button } from "@/components/ui";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Power,
  Shuffle,
  Repeat,
  Repeat1,
  Square,
  Library,
} from "lucide-react";
import { MediaBrowser } from "./MediaBrowser";
import { cn } from "@/lib/utils/cn";

// MediaPlayer feature flags (from Home Assistant)
const MEDIA_PLAYER_FEATURES = {
  PAUSE: 1,
  SEEK: 2,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  PREVIOUS_TRACK: 16,
  NEXT_TRACK: 32,
  STOP: 64,
  TURN_ON: 128,
  TURN_OFF: 256,
  PLAY_MEDIA: 512,
  VOLUME_STEP: 1024,
  SELECT_SOURCE: 2048,
  PLAY: 16384,
  SHUFFLE_SET: 32768,
  SELECT_SOUND_MODE: 65536,
  BROWSE_MEDIA: 131072,
  REPEAT_SET: 262144,
  GROUPING: 524288,
};

// Format seconds to MM:SS or HH:MM:SS
function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

interface MediaPlayerControlsProps {
  entity: HassEntity;
}

export function MediaPlayerControls({ entity }: MediaPlayerControlsProps) {
  const { callService, connection } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentPosition, setCurrentPosition] = useState<number>(0);
  const [showMediaBrowser, setShowMediaBrowser] = useState(false);
  const positionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isPlaying = entity.state === "playing";
  const isPaused = entity.state === "paused";
  const isOff = entity.state === "off";
  const isIdle = entity.state === "idle";
  const volumeLevel = entity.attributes.volume_level as number | undefined;
  const isMuted = entity.attributes.is_volume_muted as boolean | undefined;
  const mediaTitle = entity.attributes.media_title as string | undefined;
  const mediaArtist = entity.attributes.media_artist as string | undefined;
  const mediaAlbum = entity.attributes.media_album_name as string | undefined;
  const entityPicture = entity.attributes.entity_picture as string | undefined;
  const sourceList = entity.attributes.source_list as string[] | undefined;
  const currentSource = entity.attributes.source as string | undefined;
  const supportedFeatures = (entity.attributes.supported_features as number) || 0;

  // Position tracking attributes
  const mediaPosition = entity.attributes.media_position as number | undefined;
  const mediaPositionUpdatedAt = entity.attributes.media_position_updated_at as string | undefined;
  const mediaDuration = entity.attributes.media_duration as number | undefined;

  // Shuffle and repeat
  const shuffle = entity.attributes.shuffle as boolean | undefined;
  const repeatMode = entity.attributes.repeat as string | undefined;

  // Sound mode
  const soundModeList = entity.attributes.sound_mode_list as string[] | undefined;
  const currentSoundMode = entity.attributes.sound_mode as string | undefined;

  // Feature checks
  const supportsSeek = (supportedFeatures & MEDIA_PLAYER_FEATURES.SEEK) !== 0;
  const supportsStop = (supportedFeatures & MEDIA_PLAYER_FEATURES.STOP) !== 0;
  const supportsPreviousTrack = (supportedFeatures & MEDIA_PLAYER_FEATURES.PREVIOUS_TRACK) !== 0;
  const supportsNextTrack = (supportedFeatures & MEDIA_PLAYER_FEATURES.NEXT_TRACK) !== 0;
  const supportsShuffle = (supportedFeatures & MEDIA_PLAYER_FEATURES.SHUFFLE_SET) !== 0;
  const supportsRepeat = (supportedFeatures & MEDIA_PLAYER_FEATURES.REPEAT_SET) !== 0;
  const supportsSoundMode = (supportedFeatures & MEDIA_PLAYER_FEATURES.SELECT_SOUND_MODE) !== 0;
  const supportsBrowseMedia = (supportedFeatures & MEDIA_PLAYER_FEATURES.BROWSE_MEDIA) !== 0;

  const volumePercent = volumeLevel !== undefined ? Math.round(volumeLevel * 100) : 0;

  // Calculate real-time position based on media_position_updated_at
  const calculateCurrentPosition = useCallback(() => {
    if (mediaPosition === undefined) return 0;
    if (!isPlaying || !mediaPositionUpdatedAt) return mediaPosition;

    const updatedAt = new Date(mediaPositionUpdatedAt).getTime();
    const now = Date.now();
    const elapsed = (now - updatedAt) / 1000;
    const calculatedPosition = mediaPosition + elapsed;

    // Clamp to duration if available
    if (mediaDuration !== undefined) {
      return Math.min(calculatedPosition, mediaDuration);
    }
    return calculatedPosition;
  }, [mediaPosition, mediaPositionUpdatedAt, mediaDuration, isPlaying]);

  // Update position in real-time when playing
  useEffect(() => {
    // Clear any existing interval
    if (positionIntervalRef.current) {
      clearInterval(positionIntervalRef.current);
      positionIntervalRef.current = null;
    }

    // Set initial position
    setCurrentPosition(calculateCurrentPosition());

    // If playing, update every second
    if (isPlaying && mediaPosition !== undefined) {
      positionIntervalRef.current = setInterval(() => {
        setCurrentPosition(calculateCurrentPosition());
      }, 1000);
    }

    return () => {
      if (positionIntervalRef.current) {
        clearInterval(positionIntervalRef.current);
      }
    };
  }, [isPlaying, mediaPosition, mediaPositionUpdatedAt, calculateCurrentPosition]);

  const handlePlayPause = async () => {
    setIsUpdating(true);
    try {
      await callService("media_player", "media_play_pause", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handlePrevious = async () => {
    setIsUpdating(true);
    try {
      await callService("media_player", "media_previous_track", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleNext = async () => {
    setIsUpdating(true);
    try {
      await callService("media_player", "media_next_track", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleVolumeChange = async (value: number) => {
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        "volume_set",
        { volume_level: value / 100 },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleMuteToggle = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        "volume_mute",
        { is_volume_muted: !isMuted },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSourceSelect = async (source: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        "select_source",
        { source },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handlePowerToggle = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        isOff ? "turn_on" : "turn_off",
        {},
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleShuffleToggle = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        "shuffle_set",
        { shuffle: !shuffle },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleRepeatToggle = async () => {
    // Cycle through: off -> all -> one -> off
    const nextMode = repeatMode === "off" ? "all" : repeatMode === "all" ? "one" : "off";
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        "repeat_set",
        { repeat: nextMode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSoundModeSelect = async (soundMode: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        "select_sound_mode",
        { sound_mode: soundMode },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleSeek = async (positionPercent: number) => {
    if (mediaDuration === undefined) return;
    setIsUpdating(true);
    try {
      const seekPosition = (positionPercent / 100) * mediaDuration;
      await callService(
        "media_player",
        "media_seek",
        { seek_position: seekPosition },
        { entity_id: entity.entity_id }
      );
      // Update local position immediately for responsiveness
      setCurrentPosition(seekPosition);
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleStop = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "media_player",
        "media_stop",
        {},
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  // Calculate position percentage for slider
  const positionPercent = mediaDuration && mediaDuration > 0
    ? Math.min((currentPosition / mediaDuration) * 100, 100)
    : 0;

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Media Info with Album Art */}
      {(mediaTitle || mediaArtist || entityPicture) && (
        <div className="flex items-center gap-4 p-3 rounded-lg bg-bg-secondary">
          {/* Album Art */}
          {entityPicture && (
            <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-bg-tertiary shadow-md">
              <img
                src={entityPicture}
                alt={mediaAlbum || mediaTitle || "Album art"}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Hide image on error
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}

          {/* Track Info */}
          <div className={cn("flex-1 min-w-0", !entityPicture && "text-center")}>
            {mediaTitle && (
              <p className="font-medium text-text-primary truncate">{mediaTitle}</p>
            )}
            {mediaArtist && (
              <p className="text-sm text-text-secondary truncate">{mediaArtist}</p>
            )}
            {mediaAlbum && (
              <p className="text-xs text-text-tertiary truncate mt-1">{mediaAlbum}</p>
            )}
          </div>
        </div>
      )}

      {/* Seek Bar / Progress */}
      {mediaDuration !== undefined && mediaDuration > 0 && !isOff && !isIdle && (
        <div className="space-y-2">
          <div className="relative">
            <Slider
              value={positionPercent}
              onChange={() => {}}
              onChangeEnd={supportsSeek ? handleSeek : undefined}
              disabled={isUpdating || !supportsSeek}
            />
          </div>
          <div className="flex justify-between text-xs text-text-secondary">
            <span>{formatTime(currentPosition)}</span>
            <span>{formatTime(mediaDuration)}</span>
          </div>
        </div>
      )}

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-2">
        {/* Shuffle */}
        {supportsShuffle && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShuffleToggle}
            disabled={isUpdating || isOff}
            className={shuffle ? "text-accent" : ""}
            title={shuffle ? "Shuffle on" : "Shuffle off"}
          >
            <Shuffle className="w-5 h-5" />
          </Button>
        )}
        {supportsPreviousTrack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePrevious}
            disabled={isUpdating || isOff}
          >
            <SkipBack className="w-5 h-5" />
          </Button>
        )}
        {supportsStop && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleStop}
            disabled={isUpdating || isOff}
            title="Stop"
          >
            <Square className="w-5 h-5" />
          </Button>
        )}
        <Button
          variant={isPlaying ? "primary" : "secondary"}
          onClick={handlePlayPause}
          disabled={isUpdating || isOff}
          className="w-12 h-12 rounded-full"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6" />
          )}
        </Button>
        {supportsNextTrack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNext}
            disabled={isUpdating || isOff}
          >
            <SkipForward className="w-5 h-5" />
          </Button>
        )}
        {/* Repeat */}
        {supportsRepeat && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRepeatToggle}
            disabled={isUpdating || isOff}
            className={repeatMode !== "off" ? "text-accent" : ""}
            title={`Repeat: ${repeatMode || "off"}`}
          >
            {repeatMode === "one" ? (
              <Repeat1 className="w-5 h-5" />
            ) : (
              <Repeat className="w-5 h-5" />
            )}
          </Button>
        )}
      </div>

      {/* Volume Control */}
      {volumeLevel !== undefined && !isOff && (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <button
              onClick={handleMuteToggle}
              className="p-1 rounded text-text-secondary hover:text-text-primary"
              disabled={isUpdating}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>
            <div className="flex-1">
              <Slider
                value={isMuted ? 0 : volumePercent}
                onChange={() => {}}
                onChangeEnd={handleVolumeChange}
                disabled={isUpdating || isMuted}
              />
            </div>
            <span className="text-sm text-text-secondary w-10 text-right">
              {volumePercent}%
            </span>
          </div>
        </div>
      )}

      {/* Source Selection */}
      {sourceList && sourceList.length > 0 && !isOff && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Source</p>
          <select
            value={currentSource || ""}
            onChange={(e) => handleSourceSelect(e.target.value)}
            disabled={isUpdating}
            className="w-full px-3 py-2 rounded-lg border border-border bg-bg-secondary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            {sourceList.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Sound Mode Selection */}
      {supportsSoundMode && soundModeList && soundModeList.length > 0 && !isOff && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Sound Mode</p>
          <select
            value={currentSoundMode || ""}
            onChange={(e) => handleSoundModeSelect(e.target.value)}
            disabled={isUpdating}
            className="w-full px-3 py-2 rounded-lg border border-border bg-bg-secondary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            {soundModeList.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Browse Media Button */}
      {supportsBrowseMedia && !isOff && (
        <Button
          variant="secondary"
          onClick={() => setShowMediaBrowser(true)}
          disabled={isUpdating}
          className="w-full"
        >
          <Library className="w-4 h-4 mr-2" />
          Browse Media
        </Button>
      )}

      {/* Media Browser Modal */}
      <MediaBrowser
        isOpen={showMediaBrowser}
        onClose={() => setShowMediaBrowser(false)}
        entityId={entity.entity_id}
        entityName={entity.attributes.friendly_name as string || entity.entity_id}
        connection={connection}
        callService={callService}
      />

      {/* Power Toggle */}
      <div className="flex justify-center pt-2 border-t border-border">
        <Button
          variant={isOff ? "secondary" : "ghost"}
          size="sm"
          onClick={handlePowerToggle}
          disabled={isUpdating}
        >
          <Power className="w-4 h-4 mr-2" />
          {isOff ? "Turn On" : "Turn Off"}
        </Button>
      </div>
    </div>
  );
}

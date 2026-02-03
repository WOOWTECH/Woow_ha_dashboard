'use client';

import { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useMediaPlayerControl - HA Core compatible media player control hook
 *
 * Provides complete media player control logic matching HA Core behavior.
 * Includes playback controls, volume, seek, shuffle, repeat, and source selection.
 */

// HA Core MediaPlayerEntityFeature flags
export enum MediaPlayerEntityFeature {
  PAUSE = 1,
  SEEK = 2,
  VOLUME_SET = 4,
  VOLUME_MUTE = 8,
  PREVIOUS_TRACK = 16,
  NEXT_TRACK = 32,
  STOP = 64,
  TURN_ON = 128,
  TURN_OFF = 256,
  PLAY_MEDIA = 512,
  VOLUME_STEP = 1024,
  SELECT_SOURCE = 2048,
  PLAY = 16384,
  SHUFFLE_SET = 32768,
  SELECT_SOUND_MODE = 65536,
  BROWSE_MEDIA = 131072,
  REPEAT_SET = 262144,
  GROUPING = 524288,
}

// HA Core MediaPlayerState
export enum MediaPlayerState {
  OFF = 'off',
  ON = 'on',
  IDLE = 'idle',
  PLAYING = 'playing',
  PAUSED = 'paused',
  STANDBY = 'standby',
  BUFFERING = 'buffering',
}

// HA Core RepeatMode
export enum RepeatMode {
  OFF = 'off',
  ONE = 'one',
  ALL = 'all',
}

export interface MediaPlayerAttributes {
  friendly_name?: string;
  supported_features?: number;
  volume_level?: number;
  is_volume_muted?: boolean;
  media_content_id?: string;
  media_content_type?: string;
  media_duration?: number;
  media_position?: number;
  media_position_updated_at?: string;
  media_title?: string;
  media_artist?: string;
  media_album_name?: string;
  media_album_artist?: string;
  media_track?: number;
  media_series_title?: string;
  media_season?: number;
  media_episode?: number;
  app_id?: string;
  app_name?: string;
  source?: string;
  source_list?: string[];
  sound_mode?: string;
  sound_mode_list?: string[];
  shuffle?: boolean;
  repeat?: string;
  entity_picture?: string;
}

export interface UseMediaPlayerControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseMediaPlayerControlReturn {
  // State
  state: string;
  isOff: boolean;
  isOn: boolean;
  isIdle: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Media info
  mediaTitle?: string;
  mediaArtist?: string;
  mediaAlbumName?: string;
  entityPicture?: string;
  appName?: string;

  // Volume
  volumeLevel?: number;
  volumePercent: number;
  isMuted?: boolean;

  // Position & Duration
  mediaDuration?: number;
  mediaPosition?: number;
  currentPosition: number;
  positionPercent: number;

  // Source & Sound Mode
  source?: string;
  sourceList: string[];
  soundMode?: string;
  soundModeList: string[];

  // Shuffle & Repeat
  shuffle?: boolean;
  repeatMode?: string;

  // Feature flags
  supportsPause: boolean;
  supportsSeek: boolean;
  supportsVolumeSet: boolean;
  supportsVolumeMute: boolean;
  supportsPreviousTrack: boolean;
  supportsNextTrack: boolean;
  supportsStop: boolean;
  supportsTurnOn: boolean;
  supportsTurnOff: boolean;
  supportsPlayMedia: boolean;
  supportsVolumeStep: boolean;
  supportsSelectSource: boolean;
  supportsPlay: boolean;
  supportsShuffleSet: boolean;
  supportsSelectSoundMode: boolean;
  supportsBrowseMedia: boolean;
  supportsRepeatSet: boolean;
  supportsGrouping: boolean;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  toggle: () => Promise<void>;
  playMedia: (mediaContentId: string, mediaContentType: string) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  playPause: () => Promise<void>;
  stop: () => Promise<void>;
  previousTrack: () => Promise<void>;
  nextTrack: () => Promise<void>;
  setVolume: (volumeLevel: number) => Promise<void>;
  volumeUp: () => Promise<void>;
  volumeDown: () => Promise<void>;
  muteVolume: (mute: boolean) => Promise<void>;
  toggleMute: () => Promise<void>;
  seek: (position: number) => Promise<void>;
  selectSource: (source: string) => Promise<void>;
  selectSoundMode: (soundMode: string) => Promise<void>;
  setShuffle: (shuffle: boolean) => Promise<void>;
  toggleShuffle: () => Promise<void>;
  setRepeat: (repeat: string) => Promise<void>;
  cycleRepeat: () => Promise<void>;
}

function supportsFeature(features: number, feature: MediaPlayerEntityFeature): boolean {
  return (features & feature) !== 0;
}

// Format seconds to MM:SS or HH:MM:SS
export function formatMediaTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function useMediaPlayerControl({
  entity,
  callService,
}: UseMediaPlayerControlOptions): UseMediaPlayerControlReturn {
  const attrs = entity?.attributes as MediaPlayerAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // Internal state for real-time position tracking
  const [currentPosition, setCurrentPosition] = useState<number>(0);
  const positionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // State values
  const state = entity?.state ?? MediaPlayerState.OFF;
  const isOff = state === MediaPlayerState.OFF;
  const isOn = state === MediaPlayerState.ON;
  const isIdle = state === MediaPlayerState.IDLE;
  const isPlaying = state === MediaPlayerState.PLAYING;
  const isPaused = state === MediaPlayerState.PAUSED;
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Media Player';

  // Volume
  const volumeLevel = attrs?.volume_level;
  const volumePercent = volumeLevel !== undefined ? Math.round(volumeLevel * 100) : 0;

  // Position tracking
  const mediaDuration = attrs?.media_duration;
  const mediaPosition = attrs?.media_position;
  const mediaPositionUpdatedAt = attrs?.media_position_updated_at;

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

  // Position percentage for seek bar
  const positionPercent = mediaDuration && mediaDuration > 0
    ? Math.min((currentPosition / mediaDuration) * 100, 100)
    : 0;

  // Source and sound mode lists
  const sourceList = useMemo(() => attrs?.source_list ?? [], [attrs?.source_list]);
  const soundModeList = useMemo(() => attrs?.sound_mode_list ?? [], [attrs?.sound_mode_list]);

  // Feature flags
  const supportsPause = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.PAUSE);
  const supportsSeek = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.SEEK);
  const supportsVolumeSet = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.VOLUME_SET);
  const supportsVolumeMute = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.VOLUME_MUTE);
  const supportsPreviousTrack = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.PREVIOUS_TRACK);
  const supportsNextTrack = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.NEXT_TRACK);
  const supportsStop = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.STOP);
  const supportsTurnOn = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.TURN_ON);
  const supportsTurnOff = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.TURN_OFF);
  const supportsPlayMedia = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.PLAY_MEDIA);
  const supportsVolumeStep = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.VOLUME_STEP);
  const supportsSelectSource = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.SELECT_SOURCE);
  const supportsPlay = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.PLAY);
  const supportsShuffleSet = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.SHUFFLE_SET);
  const supportsSelectSoundMode = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.SELECT_SOUND_MODE);
  const supportsBrowseMedia = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.BROWSE_MEDIA);
  const supportsRepeatSet = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.REPEAT_SET);
  const supportsGrouping = supportsFeature(supportedFeatures, MediaPlayerEntityFeature.GROUPING);

  // Actions
  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'turn_on', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'turn_off', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const toggle = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'toggle', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const playMedia = useCallback(
    async (mediaContentId: string, mediaContentType: string) => {
      if (!entity) return;
      await callService(
        'media_player',
        'play_media',
        { media_content_id: mediaContentId, media_content_type: mediaContentType },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const play = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'media_play', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const pause = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'media_pause', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const playPause = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'media_play_pause', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const stop = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'media_stop', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const previousTrack = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'media_previous_track', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const nextTrack = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'media_next_track', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const setVolume = useCallback(
    async (volume: number) => {
      if (!entity) return;
      // volume is 0-100, HA expects 0-1
      await callService(
        'media_player',
        'volume_set',
        { volume_level: volume / 100 },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const volumeUp = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'volume_up', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const volumeDown = useCallback(async () => {
    if (!entity) return;
    await callService('media_player', 'volume_down', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const muteVolume = useCallback(
    async (mute: boolean) => {
      if (!entity) return;
      await callService(
        'media_player',
        'volume_mute',
        { is_volume_muted: mute },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const toggleMute = useCallback(async () => {
    if (!entity) return;
    await callService(
      'media_player',
      'volume_mute',
      { is_volume_muted: !attrs?.is_volume_muted },
      { entity_id: entity.entity_id }
    );
  }, [entity, callService, attrs?.is_volume_muted]);

  const seek = useCallback(
    async (position: number) => {
      if (!entity) return;
      await callService(
        'media_player',
        'media_seek',
        { seek_position: position },
        { entity_id: entity.entity_id }
      );
      // Update local position immediately for responsiveness
      setCurrentPosition(position);
    },
    [entity, callService]
  );

  const selectSource = useCallback(
    async (source: string) => {
      if (!entity) return;
      await callService(
        'media_player',
        'select_source',
        { source },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const selectSoundMode = useCallback(
    async (soundMode: string) => {
      if (!entity) return;
      await callService(
        'media_player',
        'select_sound_mode',
        { sound_mode: soundMode },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const setShuffle = useCallback(
    async (shuffle: boolean) => {
      if (!entity) return;
      await callService(
        'media_player',
        'shuffle_set',
        { shuffle },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const toggleShuffle = useCallback(async () => {
    if (!entity) return;
    await callService(
      'media_player',
      'shuffle_set',
      { shuffle: !attrs?.shuffle },
      { entity_id: entity.entity_id }
    );
  }, [entity, callService, attrs?.shuffle]);

  const setRepeat = useCallback(
    async (repeat: string) => {
      if (!entity) return;
      await callService(
        'media_player',
        'repeat_set',
        { repeat },
        { entity_id: entity.entity_id }
      );
    },
    [entity, callService]
  );

  const cycleRepeat = useCallback(async () => {
    if (!entity) return;
    // Cycle through: off -> all -> one -> off
    const currentRepeat = attrs?.repeat ?? RepeatMode.OFF;
    const nextMode =
      currentRepeat === RepeatMode.OFF
        ? RepeatMode.ALL
        : currentRepeat === RepeatMode.ALL
        ? RepeatMode.ONE
        : RepeatMode.OFF;
    await callService(
      'media_player',
      'repeat_set',
      { repeat: nextMode },
      { entity_id: entity.entity_id }
    );
  }, [entity, callService, attrs?.repeat]);

  return {
    // State
    state,
    isOff,
    isOn,
    isIdle,
    isPlaying,
    isPaused,
    isUnavailable,
    friendlyName,

    // Media info
    mediaTitle: attrs?.media_title,
    mediaArtist: attrs?.media_artist,
    mediaAlbumName: attrs?.media_album_name,
    entityPicture: attrs?.entity_picture,
    appName: attrs?.app_name,

    // Volume
    volumeLevel,
    volumePercent,
    isMuted: attrs?.is_volume_muted,

    // Position & Duration
    mediaDuration,
    mediaPosition,
    currentPosition,
    positionPercent,

    // Source & Sound Mode
    source: attrs?.source,
    sourceList,
    soundMode: attrs?.sound_mode,
    soundModeList,

    // Shuffle & Repeat
    shuffle: attrs?.shuffle,
    repeatMode: attrs?.repeat,

    // Feature flags
    supportsPause,
    supportsSeek,
    supportsVolumeSet,
    supportsVolumeMute,
    supportsPreviousTrack,
    supportsNextTrack,
    supportsStop,
    supportsTurnOn,
    supportsTurnOff,
    supportsPlayMedia,
    supportsVolumeStep,
    supportsSelectSource,
    supportsPlay,
    supportsShuffleSet,
    supportsSelectSoundMode,
    supportsBrowseMedia,
    supportsRepeatSet,
    supportsGrouping,

    // Actions
    turnOn,
    turnOff,
    toggle,
    playMedia,
    play,
    pause,
    playPause,
    stop,
    previousTrack,
    nextTrack,
    setVolume,
    volumeUp,
    volumeDown,
    muteVolume,
    toggleMute,
    seek,
    selectSource,
    selectSoundMode,
    setShuffle,
    toggleShuffle,
    setRepeat,
    cycleRepeat,
  };
}

export default useMediaPlayerControl;

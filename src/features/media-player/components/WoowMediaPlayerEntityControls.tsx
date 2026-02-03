'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useMediaPlayerControl, formatMediaTime, RepeatMode } from '../hooks/useMediaPlayerControl';
import { WoowControlSlider } from '@/features/lights/components/WoowControlSlider';
import { MediaBrowser } from '@/components/entities/controls/MediaBrowser';

/**
 * WoowMediaPlayerEntityControls - HA Core compatible media player controls
 *
 * This component matches the structure of HA Core's more-info-media_player:
 * 1. Album art + media info (title, artist, album)
 * 2. Seek bar with timestamps
 * 3. Playback controls (shuffle, prev, play/pause, stop, next, repeat)
 * 4. Volume slider with mute toggle
 * 5. Source selection
 * 6. Sound mode selection
 * 7. Browse media button
 * 8. Power toggle
 */

// SVG Icons for media player controls
const PlayIcon = () => (
  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8,5.14V19.14L19,12.14L8,5.14Z" />
  </svg>
);

const PauseIcon = () => (
  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14,19H18V5H14M6,19H10V5H6V19Z" />
  </svg>
);

const StopIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18,18H6V6H18V18Z" />
  </svg>
);

const PreviousIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z" />
  </svg>
);

const NextIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16,18H18V6H16M6,18L14.5,12L6,6V18Z" />
  </svg>
);

const ShuffleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14.83,13.41L13.42,14.82L16.55,17.95L14.5,20H20V14.5L17.96,16.54L14.83,13.41M14.5,4L16.54,6.04L4,18.59L5.41,20L17.96,7.46L20,9.5V4M10.59,9.17L5.41,4L4,5.41L9.17,10.58L10.59,9.17Z" />
  </svg>
);

const RepeatIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z" />
  </svg>
);

const RepeatOneIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z" />
  </svg>
);

const VolumeHighIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z" />
  </svg>
);

const VolumeMutedIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z" />
  </svg>
);

const PowerIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

const BrowseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4,6H2V20A2,2 0 0,0 4,22H18V20H4M20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16V4A2,2 0 0,0 20,2M20,12L17.5,10.5L15,12V4H20" />
  </svg>
);

const MusicNoteIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3V12.26C11.5,12.09 11,12 10.5,12A4.5,4.5 0 0,0 6,16.5A4.5,4.5 0 0,0 10.5,21A4.5,4.5 0 0,0 15,16.5V6H19V3H12Z" />
  </svg>
);

export interface WoowMediaPlayerEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowMediaPlayerEntityControls({
  entity,
  className,
}: WoowMediaPlayerEntityControlsProps) {
  const { callService, connection } = useHomeAssistant();
  const player = useMediaPlayerControl({ entity, callService });
  const [volumeValue, setVolumeValue] = useState<number | undefined>(undefined);
  const [seekValue, setSeekValue] = useState<number | undefined>(undefined);
  const [showMediaBrowser, setShowMediaBrowser] = useState(false);

  // Display volume (use internal state while dragging)
  const displayVolume = volumeValue ?? player.volumePercent;

  // Display seek position (use internal state while dragging)
  const displaySeekPercent = seekValue ?? player.positionPercent;
  const displayPosition = seekValue !== undefined && player.mediaDuration
    ? (seekValue / 100) * player.mediaDuration
    : player.currentPosition;

  // Volume slider handlers
  const handleVolumeSliderMoved = useCallback((value: number | undefined) => {
    setVolumeValue(value !== undefined ? Math.round(value) : undefined);
  }, []);

  const handleVolumeSliderChanged = useCallback((value: number) => {
    player.setVolume(Math.round(value));
    setVolumeValue(undefined);
  }, [player]);

  // Seek slider handlers
  const handleSeekSliderMoved = useCallback((value: number | undefined) => {
    setSeekValue(value);
  }, []);

  const handleSeekSliderChanged = useCallback((value: number) => {
    if (player.mediaDuration) {
      const seekPosition = (value / 100) * player.mediaDuration;
      player.seek(seekPosition);
    }
    setSeekValue(undefined);
  }, [player]);

  // Haptic feedback helper
  const forwardHaptic = useCallback(() => {
    if (navigator?.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // State display
  const getStateDisplay = () => {
    if (player.isPlaying) return 'Playing';
    if (player.isPaused) return 'Paused';
    if (player.isIdle) return 'Idle';
    if (player.isOff) return 'Off';
    return player.state.charAt(0).toUpperCase() + player.state.slice(1);
  };

  const hasMediaInfo = player.mediaTitle || player.mediaArtist || player.entityPicture;
  const showSeekBar = player.mediaDuration && player.mediaDuration > 0 && !player.isOff && !player.isIdle;

  return (
    <div className={cn('woow-entity-controls woow-entity-media flex flex-col gap-6', className)}>
      {/* Section 1: Album Art + Media Info - Enhanced with glow */}
      {hasMediaInfo && (
        <div className={cn(
          'flex items-center gap-4 p-4 rounded-[20px]',
          'bg-gradient-to-br from-white/80 to-white/60',
          'backdrop-blur-sm border border-transparent',
          'woow-animate-slide-up',
          player.isPlaying && 'shadow-[0_8px_32px_rgba(34,197,94,0.15)]'
        )}>
          {/* Album Art with enhanced styling */}
          <div className={cn(
            'woow-album-art flex-shrink-0 w-20 h-20 flex items-center justify-center',
            player.isPlaying && 'playing'
          )}>
            {player.entityPicture ? (
              <img
                src={player.entityPicture}
                alt={player.mediaAlbumName || player.mediaTitle || 'Album art'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                }}
              />
            ) : (
              <span className="text-[var(--color-text-tertiary)]">
                <MusicNoteIcon />
              </span>
            )}
            {player.entityPicture && (
              <span className="hidden text-[var(--color-text-tertiary)]">
                <MusicNoteIcon />
              </span>
            )}
          </div>

          {/* Track Info - Enhanced typography */}
          <div className="flex-1 min-w-0">
            {player.mediaTitle && (
              <p className="woow-track-title truncate">
                {player.mediaTitle}
              </p>
            )}
            {player.mediaArtist && (
              <p className="woow-track-artist truncate">
                {player.mediaArtist}
              </p>
            )}
            {player.mediaAlbumName && (
              <p className="text-xs text-[var(--color-text-tertiary)] truncate mt-1 font-body opacity-70">
                {player.mediaAlbumName}
              </p>
            )}
            {!player.mediaTitle && player.appName && (
              <p className="woow-track-artist truncate">
                {player.appName}
              </p>
            )}
          </div>
        </div>
      )}

      {/* State header when no media info */}
      {!hasMediaInfo && (
        <div className="flex items-center justify-between woow-animate-slide-up">
          <div className="flex flex-col gap-1.5">
            <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
              {player.friendlyName}
            </span>
            <div className={cn(
              'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium font-body w-fit',
              player.isPlaying
                ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700'
                : 'bg-white/60 text-[var(--color-text-secondary)]'
            )}>
              {player.isPlaying && (
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              )}
              {getStateDisplay()}
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Seek Bar with Timestamps - Enhanced progress styling */}
      {showSeekBar && (
        <div className="space-y-2 woow-animate-scale-in woow-delay-1">
          <WoowControlSlider
            value={displaySeekPercent}
            min={0}
            max={100}
            step={0.1}
            disabled={player.isUnavailable || !player.supportsSeek}
            mode="start"
            tooltipMode="interaction"
            formatTooltip={(val) => formatMediaTime((val / 100) * (player.mediaDuration ?? 0))}
            label="Seek"
            onSliderMoved={handleSeekSliderMoved}
            onValueChanged={handleSeekSliderChanged}
            sliderColor={player.isPlaying ? '#22C55E' : 'var(--color-woow-blue)'}
            className="w-full"
          />
          <div className="flex justify-between text-xs font-body px-1">
            <span className="font-medium text-[var(--color-text-primary)]">
              {formatMediaTime(displayPosition)}
            </span>
            <span className="text-[var(--color-text-secondary)]">
              {formatMediaTime(player.mediaDuration ?? 0)}
            </span>
          </div>
        </div>
      )}

      {/* Section 3: Playback Controls - Enhanced with vibrant styling */}
      <div className="woow-playback-controls woow-animate-scale-in woow-delay-2">
        {/* Shuffle */}
        {player.supportsShuffleSet && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              player.toggleShuffle();
            }}
            disabled={player.isUnavailable || player.isOff}
            className={cn(
              'woow-toggle-btn',
              player.shuffle && 'active',
              (player.isUnavailable || player.isOff) && 'opacity-50 cursor-not-allowed'
            )}
            title={player.shuffle ? 'Shuffle on' : 'Shuffle off'}
          >
            <ShuffleIcon />
          </button>
        )}

        {/* Previous Track */}
        {player.supportsPreviousTrack && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              player.previousTrack();
            }}
            disabled={player.isUnavailable || player.isOff}
            className={cn(
              'woow-playback-btn secondary',
              (player.isUnavailable || player.isOff) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <PreviousIcon />
          </button>
        )}

        {/* Stop */}
        {player.supportsStop && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              player.stop();
            }}
            disabled={player.isUnavailable || player.isOff}
            className={cn(
              'woow-toggle-btn',
              (player.isUnavailable || player.isOff) && 'opacity-50 cursor-not-allowed'
            )}
            title="Stop"
          >
            <StopIcon />
          </button>
        )}

        {/* Play/Pause - Primary button with enhanced playing state */}
        <button
          type="button"
          onClick={() => {
            forwardHaptic();
            player.playPause();
          }}
          disabled={player.isUnavailable || player.isOff}
          className={cn(
            'woow-playback-btn primary',
            player.isPlaying && 'playing',
            (player.isUnavailable || player.isOff) && 'opacity-50 cursor-not-allowed'
          )}
        >
          {player.isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>

        {/* Next Track */}
        {player.supportsNextTrack && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              player.nextTrack();
            }}
            disabled={player.isUnavailable || player.isOff}
            className={cn(
              'woow-playback-btn secondary',
              (player.isUnavailable || player.isOff) && 'opacity-50 cursor-not-allowed'
            )}
          >
            <NextIcon />
          </button>
        )}

        {/* Repeat */}
        {player.supportsRepeatSet && (
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              player.cycleRepeat();
            }}
            disabled={player.isUnavailable || player.isOff}
            className={cn(
              'woow-toggle-btn',
              player.repeatMode !== RepeatMode.OFF && 'active',
              (player.isUnavailable || player.isOff) && 'opacity-50 cursor-not-allowed'
            )}
            title={`Repeat: ${player.repeatMode || 'off'}`}
          >
            {player.repeatMode === RepeatMode.ONE ? <RepeatOneIcon /> : <RepeatIcon />}
          </button>
        )}
      </div>

      {/* Section 4: Volume Control - Enhanced styling */}
      {player.volumeLevel !== undefined && !player.isOff && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                forwardHaptic();
                player.toggleMute();
              }}
              disabled={player.isUnavailable}
              className={cn(
                'woow-toggle-btn',
                player.isMuted && 'opacity-50',
                player.isUnavailable && 'opacity-50 cursor-not-allowed'
              )}
            >
              {player.isMuted ? <VolumeMutedIcon /> : <VolumeHighIcon />}
            </button>
            <div className="flex-1">
              <WoowControlSlider
                value={player.isMuted ? 0 : displayVolume}
                min={0}
                max={100}
                step={1}
                disabled={player.isUnavailable || player.isMuted}
                mode="start"
                tooltipMode="interaction"
                formatTooltip={(val) => `${Math.round(val)}%`}
                label="Volume"
                onSliderMoved={handleVolumeSliderMoved}
                onValueChanged={handleVolumeSliderChanged}
                sliderColor="var(--color-woow-blue)"
                className="w-full"
              />
            </div>
            <span className="woow-value-badge min-w-[3rem] text-center">
              {displayVolume}%
            </span>
          </div>
        </div>
      )}

      {/* Section 5: Source Selection */}
      {player.supportsSelectSource && player.sourceList.length > 0 && !player.isOff && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-4">
          <p className="woow-label px-1">Source</p>
          <select
            value={player.source ?? ''}
            onChange={(e) => {
              forwardHaptic();
              player.selectSource(e.target.value);
            }}
            disabled={player.isUnavailable}
            className={cn(
              'woow-select',
              player.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            {player.sourceList.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Section 6: Sound Mode Selection */}
      {player.supportsSelectSoundMode && player.soundModeList.length > 0 && !player.isOff && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-5">
          <p className="woow-label px-1">Sound Mode</p>
          <select
            value={player.soundMode ?? ''}
            onChange={(e) => {
              forwardHaptic();
              player.selectSoundMode(e.target.value);
            }}
            disabled={player.isUnavailable}
            className={cn(
              'woow-select',
              player.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            {player.soundModeList.map((mode) => (
              <option key={mode} value={mode}>
                {mode.charAt(0).toUpperCase() + mode.slice(1).replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Section 7: Browse Media Button - Enhanced styling */}
      {player.supportsBrowseMedia && !player.isOff && (
        <button
          type="button"
          onClick={() => {
            forwardHaptic();
            setShowMediaBrowser(true);
          }}
          disabled={player.isUnavailable}
          className={cn(
            'woow-mode-btn w-full justify-center woow-animate-slide-up woow-delay-6',
            player.isUnavailable && 'opacity-50 cursor-not-allowed'
          )}
        >
          <BrowseIcon />
          Browse Media
        </button>
      )}

      {/* Media Browser Modal */}
      <MediaBrowser
        isOpen={showMediaBrowser}
        onClose={() => setShowMediaBrowser(false)}
        entityId={entity.entity_id}
        entityName={player.friendlyName}
        connection={connection}
        callService={callService}
      />

      {/* Section 8: Power Toggle - Enhanced divider and button */}
      {(player.supportsTurnOn || player.supportsTurnOff) && (
        <div className="flex justify-center pt-4 woow-animate-slide-up woow-delay-7">
          <div className="woow-entity-divider absolute left-0 right-0 -mt-4" />
          <button
            type="button"
            onClick={() => {
              forwardHaptic();
              player.isOff ? player.turnOn() : player.turnOff();
            }}
            disabled={player.isUnavailable}
            className={cn(
              'woow-mode-btn',
              player.isOff && 'active',
              player.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            <PowerIcon />
            {player.isOff ? 'Turn On' : 'Turn Off'}
          </button>
        </div>
      )}
    </div>
  );
}

export default WoowMediaPlayerEntityControls;

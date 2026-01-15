"use client";

import { useState, useCallback } from "react";
import type { Connection } from "home-assistant-js-websocket";

// ============================================================================
// Types
// ============================================================================

/**
 * Media item from Home Assistant browse_media response
 */
export interface MediaItem {
  /** Display title */
  title: string;
  /** Content identifier for navigation/playback */
  media_content_id: string;
  /** Content type (e.g., "music", "playlist", "artist", "album", "track") */
  media_content_type: string;
  /** Whether this item can be played */
  can_play: boolean;
  /** Whether this item can be expanded (is a folder/container) */
  can_expand: boolean;
  /** Thumbnail URL for album art */
  thumbnail?: string;
  /** Children items (when expanded) */
  children?: MediaItem[];
  /** Number of children (for display) */
  children_media_class?: string;
}

/**
 * Navigation state for breadcrumb trail
 */
export interface BrowseHistoryItem {
  title: string;
  media_content_id: string;
  media_content_type: string;
}

/**
 * Hook result
 */
export interface UseBrowseMediaResult {
  /** Current media item (folder) being viewed */
  currentItem: MediaItem | null;
  /** Loading state */
  loading: boolean;
  /** Error message if any */
  error: string | null;
  /** Breadcrumb navigation history */
  history: BrowseHistoryItem[];
  /** Browse to a specific folder/item */
  browse: (mediaContentId?: string, mediaContentType?: string) => Promise<void>;
  /** Navigate back in history */
  goBack: () => void;
  /** Navigate to specific history item */
  goToHistoryItem: (index: number) => void;
  /** Reset to root */
  reset: () => void;
  /** Play a media item */
  playMedia: (item: MediaItem) => Promise<void>;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook for browsing media library via Home Assistant WebSocket API
 */
export function useBrowseMedia(
  connection: Connection | null,
  entityId: string,
  callService: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: { entity_id: string }
  ) => Promise<void>
): UseBrowseMediaResult {
  const [currentItem, setCurrentItem] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<BrowseHistoryItem[]>([]);

  /**
   * Browse media at the specified path
   */
  const browse = useCallback(
    async (mediaContentId?: string, mediaContentType?: string) => {
      if (!connection || !entityId) {
        setError("No connection available");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Build the WebSocket message
        interface BrowseMediaMessage {
          type: "media_player/browse_media";
          entity_id: string;
          media_content_id?: string;
          media_content_type?: string;
        }

        const message: BrowseMediaMessage = {
          type: "media_player/browse_media",
          entity_id: entityId,
        };

        // Add optional parameters for sub-navigation
        if (mediaContentId) {
          message.media_content_id = mediaContentId;
        }
        if (mediaContentType) {
          message.media_content_type = mediaContentType;
        }

        // Send request
        const result = await connection.sendMessagePromise<MediaItem>(message);

        setCurrentItem(result);

        // Update history if navigating deeper
        if (mediaContentId && result) {
          setHistory((prev) => [
            ...prev,
            {
              title: result.title,
              media_content_id: result.media_content_id,
              media_content_type: result.media_content_type,
            },
          ]);
        } else if (!mediaContentId) {
          // Reset history for root browse
          setHistory([
            {
              title: result.title || "Media",
              media_content_id: result.media_content_id || "",
              media_content_type: result.media_content_type || "",
            },
          ]);
        }
      } catch (err) {
        console.error("Browse media error:", err);
        setError(err instanceof Error ? err.message : "Failed to browse media");
        setCurrentItem(null);
      } finally {
        setLoading(false);
      }
    },
    [connection, entityId]
  );

  /**
   * Navigate back in history
   */
  const goBack = useCallback(() => {
    if (history.length <= 1) return;

    const newHistory = history.slice(0, -1);
    const target = newHistory[newHistory.length - 1];

    setHistory(newHistory);

    // Re-browse to the previous location
    if (target) {
      browse(
        target.media_content_id || undefined,
        target.media_content_type || undefined
      );
    }
  }, [history, browse]);

  /**
   * Navigate to a specific history item
   */
  const goToHistoryItem = useCallback(
    (index: number) => {
      if (index < 0 || index >= history.length) return;

      const target = history[index];
      const newHistory = history.slice(0, index + 1);

      setHistory(newHistory);

      // Re-browse to that location
      browse(
        target.media_content_id || undefined,
        target.media_content_type || undefined
      );
    },
    [history, browse]
  );

  /**
   * Reset to root
   */
  const reset = useCallback(() => {
    setCurrentItem(null);
    setHistory([]);
    setError(null);
  }, []);

  /**
   * Play a media item
   */
  const playMedia = useCallback(
    async (item: MediaItem) => {
      if (!item.can_play) {
        setError("This item cannot be played");
        return;
      }

      try {
        await callService(
          "media_player",
          "play_media",
          {
            media_content_id: item.media_content_id,
            media_content_type: item.media_content_type,
          },
          { entity_id: entityId }
        );
      } catch (err) {
        console.error("Play media error:", err);
        setError(err instanceof Error ? err.message : "Failed to play media");
      }
    },
    [callService, entityId]
  );

  return {
    currentItem,
    loading,
    error,
    history,
    browse,
    goBack,
    goToHistoryItem,
    reset,
    playMedia,
  };
}

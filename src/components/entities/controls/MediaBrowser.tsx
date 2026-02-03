"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Connection } from "home-assistant-js-websocket";
import {
  X,
  ChevronRight,
  ChevronLeft,
  Play,
  Folder,
  Music,
  Disc,
  User,
  ListMusic,
  Radio,
  Image,
  Film,
  Tv,
  Loader2,
  AlertCircle,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useBrowseMedia, type MediaItem } from "@/hooks/useBrowseMedia";

// ============================================================================
// Types
// ============================================================================

interface MediaBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  entityId: string;
  entityName: string;
  connection: Connection | null;
  callService: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: { entity_id: string }
  ) => Promise<void>;
}

// ============================================================================
// Icon Mapping
// ============================================================================

/**
 * Media icon component that renders appropriate icon for content type
 */
function MediaIcon({ contentType, canExpand, className }: { contentType: string; canExpand: boolean; className?: string }) {
  const type = contentType?.toLowerCase() || "";

  if (canExpand) {
    if (type.includes("artist")) return <User className={className} />;
    if (type.includes("album")) return <Disc className={className} />;
    if (type.includes("playlist")) return <ListMusic className={className} />;
    if (type.includes("channel") || type.includes("radio")) return <Radio className={className} />;
    if (type.includes("movie") || type.includes("video")) return <Film className={className} />;
    if (type.includes("tv") || type.includes("episode")) return <Tv className={className} />;
    return <Folder className={className} />;
  }

  if (type.includes("track") || type.includes("music") || type.includes("song")) return <Music className={className} />;
  if (type.includes("image") || type.includes("photo")) return <Image className={className} />;
  if (type.includes("movie") || type.includes("video")) return <Film className={className} />;
  if (type.includes("episode") || type.includes("tv")) return <Tv className={className} />;

  return <Music className={className} />;
}

// ============================================================================
// Sub-components
// ============================================================================

interface MediaItemCardProps {
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
}

function MediaItemCard({ item, onSelect, onPlay }: MediaItemCardProps) {
  const [imageError, setImageError] = useState(false);

  const handleClick = () => {
    if (item.can_expand) {
      onSelect(item);
    } else if (item.can_play) {
      onPlay(item);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex flex-col items-center p-3 rounded-lg transition-all",
        "bg-bg-secondary hover:bg-bg-tertiary",
        "border border-transparent hover:border-border",
        "group text-left w-full",
        item.can_play && !item.can_expand && "hover:ring-2 hover:ring-accent/50"
      )}
    >
      {/* Thumbnail or Icon */}
      <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-bg-tertiary mb-2">
        {item.thumbnail && !imageError ? (
          <img
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MediaIcon
              contentType={item.media_content_type}
              canExpand={item.can_expand}
              className="w-12 h-12 text-text-tertiary"
            />
          </div>
        )}

        {/* Play overlay for playable items */}
        {item.can_play && (
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center",
              "bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity"
            )}
          >
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
              <Play className="w-6 h-6 text-white ml-1" />
            </div>
          </div>
        )}

        {/* Folder indicator */}
        {item.can_expand && (
          <div className="absolute bottom-1 right-1 p-1 rounded bg-black/50">
            <ChevronRight className="w-4 h-4 text-white" />
          </div>
        )}
      </div>

      {/* Title */}
      <p className="text-sm text-text-primary font-medium truncate w-full text-center">
        {item.title}
      </p>

      {/* Subtitle (content type) */}
      <p className="text-xs text-text-tertiary truncate w-full text-center capitalize">
        {item.media_content_type?.replace(/_/g, " ") || "Media"}
      </p>
    </button>
  );
}

interface BreadcrumbProps {
  history: { title: string; media_content_id: string }[];
  onNavigate: (index: number) => void;
}

function Breadcrumb({ history, onNavigate }: BreadcrumbProps) {
  if (history.length <= 1) return null;

  return (
    <div className="flex items-center gap-1 text-sm overflow-x-auto pb-2 scrollbar-thin">
      {history.map((item, index) => (
        <React.Fragment key={`${item.media_content_id}-${index}`}>
          {index > 0 && (
            <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
          )}
          <button
            onClick={() => onNavigate(index)}
            className={cn(
              "px-2 py-1 rounded hover:bg-bg-tertiary transition-colors truncate max-w-[150px]",
              index === history.length - 1
                ? "text-text-primary font-medium"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            {index === 0 ? (
              <Home className="w-4 h-4" />
            ) : (
              item.title
            )}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export function MediaBrowser({
  isOpen,
  onClose,
  entityId,
  entityName,
  connection,
  callService,
}: MediaBrowserProps) {
  const {
    currentItem,
    loading,
    error,
    history,
    browse,
    goBack,
    goToHistoryItem,
    reset,
    playMedia,
  } = useBrowseMedia(connection, entityId, callService);

  // Initial load when opened
  useEffect(() => {
    if (isOpen && !currentItem && !loading) {
      browse();
    }
  }, [isOpen, currentItem, loading, browse]);

  // Reset when closed
  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleItemSelect = (item: MediaItem) => {
    browse(item.media_content_id, item.media_content_type);
  };

  const handlePlay = async (item: MediaItem) => {
    await playMedia(item);
    onClose();
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          "relative w-full max-w-3xl max-h-[80vh] rounded-xl border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)]",
          "animate-in fade-in-0 zoom-in-95 duration-200",
          "flex flex-col"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 flex-shrink-0 bg-black/[0.02] dark:bg-white/[0.02]">
          <div className="flex items-center gap-3">
            {history.length > 1 && (
              <button
                onClick={goBack}
                className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-text-primary transition-colors"
                title="Go back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                Browse Media
              </h2>
              <p className="text-xs text-text-secondary">{entityName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Breadcrumb */}
        {history.length > 1 && (
          <div className="px-4 pt-3 flex-shrink-0">
            <Breadcrumb history={history} onNavigate={goToHistoryItem} />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-accent animate-spin mb-3" />
              <p className="text-sm text-text-secondary">Loading media...</p>
            </div>
          )}

          {error && !loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
              <p className="text-text-primary font-medium">Failed to load media</p>
              <p className="text-sm text-text-secondary mt-1">{error}</p>
              <button
                onClick={() => browse()}
                className="mt-4 px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && currentItem && (
            <>
              {currentItem.children && currentItem.children.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {currentItem.children.map((child, index) => (
                    <MediaItemCard
                      key={`${child.media_content_id}-${index}`}
                      item={child}
                      onSelect={handleItemSelect}
                      onPlay={handlePlay}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <Folder className="w-12 h-12 text-text-tertiary mb-3" />
                  <p className="text-text-secondary">No media found</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer with current path info */}
        {currentItem && !loading && (
          <div className="px-4 py-2 flex-shrink-0 bg-black/[0.02] dark:bg-white/[0.02]">
            <p className="text-xs text-text-tertiary">
              {currentItem.children?.length || 0} items
              {currentItem.title && ` in "${currentItem.title}"`}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

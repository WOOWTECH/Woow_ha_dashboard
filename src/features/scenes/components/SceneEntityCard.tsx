'use client';

import React from 'react';
import { Trash2, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { HassEntity } from '@/types/ha';
import type { SceneEntityState, EditorMode } from '../hooks/useSceneEditor';

interface SceneEntityCardProps {
  entityState: SceneEntityState;
  currentEntity?: HassEntity;
  mode: EditorMode;
  onTap: () => void;
  onRemove: () => void;
}

// Get domain-specific state display
function getStateDisplay(entityState: SceneEntityState): string {
  const domain = entityState.entity_id.split('.')[0];
  const state = entityState.state;
  const attrs = entityState.attributes;

  if (state === 'on' || state === 'open') {
    // Add attribute info for "on" states
    if (domain === 'light' && attrs.brightness !== undefined) {
      return `ON · ${Math.round(((attrs.brightness as number) / 255) * 100)}%`;
    }
    if (domain === 'cover' && attrs.position !== undefined) {
      return `OPEN · ${attrs.position}%`;
    }
    if (domain === 'fan' && attrs.percentage !== undefined) {
      return `ON · ${attrs.percentage}%`;
    }
    if (domain === 'media_player' && attrs.volume_level !== undefined) {
      return `ON · Vol ${Math.round((attrs.volume_level as number) * 100)}%`;
    }
    return state.toUpperCase();
  }

  if (domain === 'climate') {
    const temp = attrs.temperature ?? state;
    return `${state.toUpperCase()} · ${temp}°`;
  }

  return state.toUpperCase();
}

// Get state color
function getStateColor(state: string): string {
  switch (state) {
    case 'on':
    case 'open':
    case 'playing':
    case 'home':
      return 'bg-emerald-500';
    case 'off':
    case 'closed':
    case 'idle':
    case 'paused':
      return 'bg-gray-400';
    case 'unavailable':
    case 'unknown':
      return 'bg-red-500';
    default:
      return 'bg-[var(--color-woow-blue)]';
  }
}

export function SceneEntityCard({
  entityState,
  currentEntity,
  mode,
  onTap,
  onRemove,
}: SceneEntityCardProps) {
  const friendlyName =
    (currentEntity?.attributes?.friendly_name as string) ||
    entityState.entity_id.split('.')[1].replace(/_/g, ' ');
  const domain = entityState.entity_id.split('.')[0];
  const stateDisplay = getStateDisplay(entityState);
  const stateColor = getStateColor(entityState.state);

  // Check if current HA state differs from scene state (Live mode indicator)
  const isLiveStateDifferent =
    mode === 'live' && currentEntity && currentEntity.state !== entityState.state;

  return (
    <div
      className={cn(
        'group rounded-[20px] p-4',
        'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
        'border border-transparent',
        'shadow-lg',
        'transition-all hover:shadow-xl',
        mode === 'live' && 'cursor-pointer hover:bg-white/90 dark:hover:bg-gray-900/90'
      )}
      onClick={mode === 'live' ? onTap : undefined}
    >
      <div className="flex items-center gap-4">
        {/* State indicator */}
        <div className={cn('w-3 h-3 rounded-full', stateColor)} />

        {/* Entity info */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 dark:text-white truncate capitalize">
            {friendlyName}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {domain} · {stateDisplay}
            {isLiveStateDifferent && (
              <span className="ml-2 text-amber-500">(HA: {currentEntity?.state})</span>
            )}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {mode === 'live' && (
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[var(--color-woow-blue)] transition-colors" />
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className={cn(
              'p-2 rounded-xl',
              'text-gray-400 hover:text-red-500',
              'hover:bg-red-500/10',
              'transition-colors'
            )}
            title="Remove from scene"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default SceneEntityCard;

'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { HassEntity } from '@/types/ha';
import type { SceneEntityState } from '../hooks/useSceneEditor';

interface SceneReviewControlsProps {
  entityState: SceneEntityState;
  currentEntity?: HassEntity;
  onUpdate: (updates: Partial<SceneEntityState>) => void;
  onRemove: () => void;
}

// Get available states for a domain
function getStateOptions(domain: string): { value: string; label: string }[] {
  switch (domain) {
    case 'light':
    case 'switch':
    case 'input_boolean':
    case 'fan':
      return [
        { value: 'on', label: 'On' },
        { value: 'off', label: 'Off' },
      ];
    case 'cover':
      return [
        { value: 'open', label: 'Open' },
        { value: 'closed', label: 'Closed' },
      ];
    case 'lock':
      return [
        { value: 'locked', label: 'Locked' },
        { value: 'unlocked', label: 'Unlocked' },
      ];
    case 'climate':
      return [
        { value: 'off', label: 'Off' },
        { value: 'heat', label: 'Heat' },
        { value: 'cool', label: 'Cool' },
        { value: 'heat_cool', label: 'Heat/Cool' },
        { value: 'auto', label: 'Auto' },
        { value: 'dry', label: 'Dry' },
        { value: 'fan_only', label: 'Fan Only' },
      ];
    case 'media_player':
      return [
        { value: 'on', label: 'On' },
        { value: 'off', label: 'Off' },
        { value: 'playing', label: 'Playing' },
        { value: 'paused', label: 'Paused' },
        { value: 'idle', label: 'Idle' },
      ];
    case 'vacuum':
      return [
        { value: 'cleaning', label: 'Cleaning' },
        { value: 'docked', label: 'Docked' },
        { value: 'paused', label: 'Paused' },
        { value: 'idle', label: 'Idle' },
        { value: 'returning', label: 'Returning' },
      ];
    case 'humidifier':
      return [
        { value: 'on', label: 'On' },
        { value: 'off', label: 'Off' },
      ];
    case 'valve':
      return [
        { value: 'open', label: 'Open' },
        { value: 'closed', label: 'Closed' },
      ];
    default:
      return [
        { value: 'on', label: 'On' },
        { value: 'off', label: 'Off' },
      ];
  }
}

export function SceneReviewControls({
  entityState,
  currentEntity,
  onUpdate,
  onRemove,
}: SceneReviewControlsProps) {
  const friendlyName =
    (currentEntity?.attributes?.friendly_name as string) ||
    entityState.entity_id.split('.')[1].replace(/_/g, ' ');
  const domain = entityState.entity_id.split('.')[0];
  const stateOptions = getStateOptions(domain);

  const handleStateChange = (newState: string) => {
    onUpdate({ state: newState });
  };

  const handleAttributeChange = (key: string, value: unknown) => {
    onUpdate({
      attributes: {
        ...entityState.attributes,
        [key]: value,
      },
    });
  };

  return (
    <div
      className={cn(
        'rounded-[20px] p-4',
        'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
        'border border-transparent',
        'shadow-lg'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-medium text-gray-900 dark:text-white capitalize">
            {friendlyName}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {entityState.entity_id}
          </p>
        </div>
        <button
          onClick={onRemove}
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

      {/* State selector */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-500 dark:text-gray-400 w-20">State</label>
          <select
            value={entityState.state}
            onChange={(e) => handleStateChange(e.target.value)}
            className={cn(
              'flex-1 px-3 py-2 rounded-xl',
              'bg-white/50 dark:bg-gray-800/50',
              'border border-transparent',
              'text-gray-900 dark:text-white',
              'focus:outline-none focus:ring-2 focus:ring-[var(--color-woow-blue)]'
            )}
          >
            {stateOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Domain-specific controls */}
        {domain === 'light' && entityState.state === 'on' && (
          <>
            {entityState.attributes.brightness !== undefined && (
              <div className="flex items-center gap-3">
                <label className="text-sm text-gray-500 dark:text-gray-400 w-20">
                  Brightness
                </label>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={(entityState.attributes.brightness as number) || 0}
                  onChange={(e) =>
                    handleAttributeChange('brightness', parseInt(e.target.value))
                  }
                  className="flex-1 accent-[var(--color-woow-blue)]"
                />
                <span className="text-sm text-gray-600 dark:text-gray-300 w-12 text-right">
                  {Math.round(
                    (((entityState.attributes.brightness as number) || 0) / 255) * 100
                  )}
                  %
                </span>
              </div>
            )}
            {entityState.attributes.color_temp !== undefined && (
              <div className="flex items-center gap-3">
                <label className="text-sm text-gray-500 dark:text-gray-400 w-20">
                  Color Temp
                </label>
                <input
                  type="range"
                  min="153"
                  max="500"
                  value={(entityState.attributes.color_temp as number) || 300}
                  onChange={(e) =>
                    handleAttributeChange('color_temp', parseInt(e.target.value))
                  }
                  className="flex-1 accent-[var(--color-woow-blue)]"
                />
                <span className="text-sm text-gray-600 dark:text-gray-300 w-12 text-right">
                  {Math.round(1000000 / (entityState.attributes.color_temp as number))}K
                </span>
              </div>
            )}
          </>
        )}

        {domain === 'cover' && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400 w-20">Position</label>
            <input
              type="range"
              min="0"
              max="100"
              value={(entityState.attributes.position as number) || 0}
              onChange={(e) =>
                handleAttributeChange('position', parseInt(e.target.value))
              }
              className="flex-1 accent-[var(--color-woow-blue)]"
            />
            <span className="text-sm text-gray-600 dark:text-gray-300 w-12 text-right">
              {(entityState.attributes.position as number) || 0}%
            </span>
          </div>
        )}

        {domain === 'fan' && entityState.state === 'on' && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400 w-20">Speed</label>
            <input
              type="range"
              min="0"
              max="100"
              value={(entityState.attributes.percentage as number) || 0}
              onChange={(e) =>
                handleAttributeChange('percentage', parseInt(e.target.value))
              }
              className="flex-1 accent-[var(--color-woow-blue)]"
            />
            <span className="text-sm text-gray-600 dark:text-gray-300 w-12 text-right">
              {(entityState.attributes.percentage as number) || 0}%
            </span>
          </div>
        )}

        {domain === 'climate' && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400 w-20">Temp</label>
            <input
              type="number"
              min="10"
              max="35"
              step="0.5"
              value={(entityState.attributes.temperature as number) || 20}
              onChange={(e) =>
                handleAttributeChange('temperature', parseFloat(e.target.value))
              }
              className={cn(
                'flex-1 px-3 py-2 rounded-xl',
                'bg-white/50 dark:bg-gray-800/50',
                'border border-transparent',
                'text-gray-900 dark:text-white',
                'focus:outline-none focus:ring-2 focus:ring-[var(--color-woow-blue)]'
              )}
            />
            <span className="text-sm text-gray-600 dark:text-gray-300">°C</span>
          </div>
        )}

        {domain === 'media_player' && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400 w-20">Volume</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={(entityState.attributes.volume_level as number) || 0}
              onChange={(e) =>
                handleAttributeChange('volume_level', parseFloat(e.target.value))
              }
              className="flex-1 accent-[var(--color-woow-blue)]"
            />
            <span className="text-sm text-gray-600 dark:text-gray-300 w-12 text-right">
              {Math.round(((entityState.attributes.volume_level as number) || 0) * 100)}%
            </span>
          </div>
        )}

        {domain === 'humidifier' && entityState.state === 'on' && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400 w-20">Humidity</label>
            <input
              type="range"
              min="0"
              max="100"
              value={(entityState.attributes.humidity as number) || 50}
              onChange={(e) =>
                handleAttributeChange('humidity', parseInt(e.target.value))
              }
              className="flex-1 accent-[var(--color-woow-blue)]"
            />
            <span className="text-sm text-gray-600 dark:text-gray-300 w-12 text-right">
              {(entityState.attributes.humidity as number) || 50}%
            </span>
          </div>
        )}

        {domain === 'input_number' && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400 w-20">Value</label>
            <input
              type="number"
              value={parseFloat(entityState.state) || 0}
              onChange={(e) => onUpdate({ state: e.target.value })}
              className={cn(
                'flex-1 px-3 py-2 rounded-xl',
                'bg-white/50 dark:bg-gray-800/50',
                'border border-transparent',
                'text-gray-900 dark:text-white',
                'focus:outline-none focus:ring-2 focus:ring-[var(--color-woow-blue)]'
              )}
            />
          </div>
        )}

        {domain === 'input_select' && currentEntity?.attributes?.options && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400 w-20">Option</label>
            <select
              value={entityState.state}
              onChange={(e) => onUpdate({ state: e.target.value })}
              className={cn(
                'flex-1 px-3 py-2 rounded-xl',
                'bg-white/50 dark:bg-gray-800/50',
                'border border-transparent',
                'text-gray-900 dark:text-white',
                'focus:outline-none focus:ring-2 focus:ring-[var(--color-woow-blue)]'
              )}
            >
              {(currentEntity.attributes.options as string[]).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

export default SceneReviewControls;

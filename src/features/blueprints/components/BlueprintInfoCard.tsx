'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Blueprint } from '../types';
import { countInputs, getBlueprintIcon } from '../types';

interface BlueprintInfoCardProps {
  blueprint: Blueprint;
}

export function BlueprintInfoCard({ blueprint }: BlueprintInfoCardProps) {
  const { metadata, path } = blueprint;
  const inputCount = countInputs(metadata.input);
  const iconName = getBlueprintIcon(metadata.name);

  return (
    <div
      className={cn(
        'rounded-[20px] p-5',
        'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
        'border border-transparent',
        'shadow-lg'
      )}
    >
      {/* Icon and Title */}
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'flex-shrink-0 w-14 h-14 rounded-2xl',
            'bg-[var(--color-woow-blue)]/10',
            'flex items-center justify-center'
          )}
        >
          <span
            className="material-symbols-rounded text-[var(--color-woow-blue)]"
            style={{ fontSize: '28px' }}
          >
            {iconName}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {metadata.name}
          </h2>
          {metadata.description && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {metadata.description}
            </p>
          )}
        </div>
      </div>

      {/* Info Grid */}
      <div className="mt-4 pt-4 bg-black/[0.02] dark:bg-white/[0.02] -mx-5 px-5 pb-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
              Creates
            </p>
            <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
              {metadata.domain}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
              Inputs
            </p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {inputCount}
            </p>
          </div>
          {metadata.homeassistant?.min_version && (
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                Min Version
              </p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {metadata.homeassistant.min_version}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Source */}
      {metadata.source_url && (
        <div className="mt-4 pt-4">
          <a
            href={metadata.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex items-center gap-2 text-sm',
              'text-[var(--color-woow-blue)] hover:underline'
            )}
          >
            <ExternalLink className="w-4 h-4" />
            <span className="truncate max-w-[300px]">{path}</span>
          </a>
        </div>
      )}

      {/* Path (if no source URL) */}
      {!metadata.source_url && (
        <div className="mt-4 pt-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
            Path
          </p>
          <p className="text-sm font-mono text-gray-600 dark:text-gray-400 truncate">
            {path}
          </p>
        </div>
      )}
    </div>
  );
}

export default BlueprintInfoCard;

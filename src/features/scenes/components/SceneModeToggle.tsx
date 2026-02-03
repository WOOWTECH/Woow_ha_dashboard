'use client';

import React from 'react';
import { Radio, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { EditorMode } from '../hooks/useSceneEditor';

interface SceneModeToggleProps {
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  entityCount: number;
}

export function SceneModeToggle({
  mode,
  onModeChange,
  entityCount,
}: SceneModeToggleProps) {
  return (
    <div
      className={cn(
        'rounded-[20px] p-2',
        'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
        'border border-transparent',
        'shadow-lg'
      )}
    >
      <div className="flex gap-2">
        {/* Live Mode */}
        <button
          onClick={() => onModeChange('live')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl',
            'font-medium transition-all',
            mode === 'live'
              ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-gray-800/50'
          )}
        >
          <Radio className={cn('w-5 h-5', mode === 'live' && 'animate-pulse')} />
          <span>Live Mode</span>
        </button>

        {/* Review Mode */}
        <button
          onClick={() => onModeChange('review')}
          disabled={entityCount === 0}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl',
            'font-medium transition-all',
            mode === 'review'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-gray-800/50',
            entityCount === 0 && 'opacity-50 cursor-not-allowed'
          )}
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Review Mode</span>
        </button>
      </div>

      {/* Mode description */}
      <div className="mt-2 px-2">
        {mode === 'live' ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse" />
            Tap entities to adjust their states in real-time
          </p>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full mr-2" />
            Review and fine-tune captured states before saving
          </p>
        )}
      </div>
    </div>
  );
}

export default SceneModeToggle;

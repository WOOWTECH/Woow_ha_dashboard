'use client';

import React, { useState } from 'react';
import { MdiIcon } from '@/components/ui/MdiIcon';
import { MdiIconPicker, getIconPath } from '@/components/ui/MdiIconPicker';
import { mdiPalette } from '@mdi/js';
import { cn } from '@/lib/utils/cn';

interface SceneMetadataCardProps {
  name: string;
  onNameChange: (name: string) => void;
  icon: string;
  onIconChange: (icon: string) => void;
}

export function SceneMetadataCard({
  name,
  onNameChange,
  icon,
  onIconChange,
}: SceneMetadataCardProps) {
  const [showIconPicker, setShowIconPicker] = useState(false);

  return (
    <div
      className={cn(
        'rounded-[20px] p-4',
        'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
        'border border-transparent',
        'shadow-lg'
      )}
    >
      <div className="flex gap-4 items-center">
        {/* Icon picker */}
        <div className="relative">
          <button
            onClick={() => setShowIconPicker(!showIconPicker)}
            className={cn(
              'w-14 h-14 flex items-center justify-center rounded-2xl',
              'bg-[var(--color-woow-blue)]/10',
              'border border-[var(--color-woow-blue)]/20',
              'hover:bg-[var(--color-woow-blue)]/20',
              'transition-colors'
            )}
          >
            <MdiIcon
              path={getIconPath(icon) || mdiPalette}
              size={28}
              className="text-[var(--color-woow-blue)]"
            />
          </button>
          {showIconPicker && (
            <div className="absolute top-full left-0 mt-2 z-50">
              <MdiIconPicker
                value={icon}
                onChange={(newIcon) => {
                  onIconChange(newIcon);
                  setShowIconPicker(false);
                }}
                onClose={() => setShowIconPicker(false)}
              />
            </div>
          )}
        </div>

        {/* Name input */}
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Scene name..."
          className={cn(
            'flex-1 px-4 py-3 rounded-xl',
            'bg-white/50 dark:bg-gray-800/50',
            'border border-transparent',
            'text-gray-900 dark:text-white text-lg font-medium',
            'placeholder:text-gray-400 dark:placeholder:text-gray-500',
            'focus:outline-none focus:ring-2 focus:ring-[var(--color-woow-blue)]',
            'transition-all'
          )}
        />
      </div>
    </div>
  );
}

export default SceneMetadataCard;

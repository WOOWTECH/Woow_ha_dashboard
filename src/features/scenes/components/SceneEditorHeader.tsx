'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, Play, Save } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface SceneEditorHeaderProps {
  name: string;
  isEditing: boolean;
  isDirty: boolean;
  isSubmitting: boolean;
  canSave: boolean;
  onSave: () => Promise<void>;
  onApply: () => Promise<void>;
  onDelete: () => Promise<void>;
}

export function SceneEditorHeader({
  name,
  isEditing,
  isDirty,
  isSubmitting,
  canSave,
  onSave,
  onApply,
  onDelete,
}: SceneEditorHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (isDirty) {
      const confirmed = window.confirm('You have unsaved changes. Are you sure you want to leave?');
      if (!confirmed) return;
    }
    router.push('/scenes');
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this scene? This action cannot be undone.');
    if (confirmed) {
      await onDelete();
      router.push('/scenes');
    }
  };

  const handleSave = async () => {
    await onSave();
    if (!isEditing) {
      // Navigate to scenes list after creating new scene
      router.push('/scenes');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-b border-white/10 dark:border-slate-700/30">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        {/* Left: Back button + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={handleBack}
            className={cn(
              'p-2 rounded-xl',
              'bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm',
              'border border-transparent',
              'text-gray-600 dark:text-gray-300',
              'hover:bg-white/80 dark:hover:bg-gray-800/80',
              'transition-colors'
            )}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
              {name || (isEditing ? 'Edit Scene' : 'Create Scene')}
            </h1>
            {isDirty && (
              <p className="text-xs text-amber-600 dark:text-amber-400">Unsaved changes</p>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Delete button (edit mode only) */}
          {isEditing && (
            <button
              onClick={handleDelete}
              disabled={isSubmitting}
              className={cn(
                'p-2.5 rounded-xl',
                'bg-red-500/10 text-red-600 dark:text-red-400',
                'hover:bg-red-500/20',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'transition-colors'
              )}
              title="Delete Scene"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}

          {/* Apply button */}
          <button
            onClick={onApply}
            disabled={isSubmitting || !canSave}
            className={cn(
              'px-4 py-2.5 rounded-xl flex items-center gap-2',
              'bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm',
              'border border-transparent',
              'text-gray-700 dark:text-gray-200 font-medium',
              'hover:bg-white/80 dark:hover:bg-gray-800/80',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors'
            )}
            title="Apply Scene"
          >
            <Play className="w-4 h-4" />
            <span className="hidden sm:inline">Apply</span>
          </button>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={isSubmitting || !canSave}
            className={cn(
              'px-4 py-2.5 rounded-xl flex items-center gap-2',
              'bg-[var(--color-woow-blue)] text-white font-medium',
              'hover:bg-[var(--color-woow-blue)]/90',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors shadow-lg shadow-[var(--color-woow-blue)]/20'
            )}
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default SceneEditorHeader;

'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface BlueprintHeaderProps {
  title: string;
  onSave: () => void;
  isSaving: boolean;
  canSave: boolean;
  hasUnsavedChanges?: boolean;
}

export function BlueprintHeader({
  title,
  onSave,
  isSaving,
  canSave,
  hasUnsavedChanges = false,
}: BlueprintHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm(
        'You have unsaved changes. Are you sure you want to leave?'
      );
      if (!confirmed) return;
    }
    router.back();
  };

  return (
    <div
      className={cn(
        'sticky top-0 z-10',
        'flex items-center justify-between gap-4 p-4',
        'bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl',
        'border-b border-white/10 dark:border-slate-700/30'
      )}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={handleBack}
          aria-label="Go back"
          className={cn(
            'p-2.5 rounded-xl',
            'bg-white/70 dark:bg-gray-800/70',
            'border border-transparent',
            'text-gray-600 dark:text-gray-400',
            'hover:bg-white dark:hover:bg-gray-800',
            'transition-colors'
          )}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Create from Blueprint
          </p>
        </div>
      </div>

      <button
        onClick={onSave}
        disabled={!canSave || isSaving}
        className={cn(
          'flex items-center gap-2 px-5 py-2.5 rounded-xl',
          'font-medium text-sm',
          'transition-all duration-200',
          canSave && !isSaving
            ? 'bg-[var(--color-woow-blue)] text-white hover:bg-[var(--color-woow-blue)]/90 shadow-lg shadow-[var(--color-woow-blue)]/25'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
        )}
      >
        {isSaving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Saving...</span>
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            <span>Save</span>
          </>
        )}
      </button>
    </div>
  );
}

export default BlueprintHeader;

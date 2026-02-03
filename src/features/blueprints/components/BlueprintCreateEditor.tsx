'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RefreshCw, AlertCircle, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useBlueprintCreate } from '../hooks/useBlueprintCreate';
import { BlueprintHeader } from './BlueprintHeader';
import { BlueprintInfoCard } from './BlueprintInfoCard';
import { BlueprintInputs } from './BlueprintInputs';
import type { BlueprintDomain } from '../types';

interface BlueprintCreateEditorProps {
  blueprintPath: string;
}

export function BlueprintCreateEditor({ blueprintPath }: BlueprintCreateEditorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const domain = (searchParams.get('domain') as BlueprintDomain) || 'automation';

  const {
    blueprint,
    isLoadingBlueprint,
    blueprintError,
    name,
    setName,
    inputValues,
    setInputValue,
    create,
    isSubmitting,
    submitError,
    isValid,
    missingRequired,
    isDirty,
  } = useBlueprintCreate({
    blueprintPath,
    domain,
  });

  const handleSave = async () => {
    try {
      await create();
      // Redirect to automations or scripts list
      if (domain === 'automation') {
        router.push('/automations');
      } else {
        router.push('/scripts');
      }
    } catch {
      // Error is handled in the hook
    }
  };

  // Loading state
  if (isLoadingBlueprint) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <RefreshCw className="w-8 h-8 text-[var(--color-woow-blue)] animate-spin" />
      </div>
    );
  }

  // Error state
  if (blueprintError || !blueprint) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-xl mx-auto p-4 sm:p-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => router.back()}
              className={cn(
                'p-2.5 rounded-xl',
                'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
                'border border-transparent',
                'text-gray-600 dark:text-gray-400',
                'hover:bg-white dark:hover:bg-gray-800',
                'transition-colors'
              )}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Blueprint Not Found
            </h1>
          </div>

          <div
            className={cn(
              'flex flex-col items-center justify-center py-16 px-4',
              'rounded-[20px]',
              'bg-red-50/50 dark:bg-red-900/20',
              'border border-red-200/50 dark:border-red-800/30'
            )}
          >
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Unable to load blueprint
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
              {blueprintError || 'The requested blueprint could not be found.'}
            </p>
            <button
              onClick={() => router.push('/blueprints')}
              className={cn(
                'px-4 py-2 rounded-xl',
                'bg-[var(--color-woow-blue)] text-white',
                'font-medium text-sm',
                'hover:bg-[var(--color-woow-blue)]/90',
                'transition-colors'
              )}
            >
              Back to Blueprints
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <BlueprintHeader
        title={blueprint.metadata.name}
        onSave={handleSave}
        isSaving={isSubmitting}
        canSave={isValid}
        hasUnsavedChanges={isDirty}
      />

      <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Blueprint Info */}
        <BlueprintInfoCard blueprint={blueprint} />

        {/* Name Input */}
        <div
          className={cn(
            'rounded-[20px] p-5',
            'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
            'border border-transparent',
            'shadow-lg'
          )}
        >
          <label
            htmlFor="blueprint-name"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Name <span className="text-red-500">*</span>
          </label>
          <input
            id="blueprint-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`My ${domain === 'automation' ? 'Automation' : 'Script'}`}
            className={cn(
              'w-full px-4 py-3 rounded-xl',
              'bg-white/50 dark:bg-gray-800/50',
              'border',
              missingRequired.includes('name')
                ? 'border-red-500/50 focus:ring-red-500'
                : 'border-white/20 focus:ring-[var(--color-woow-blue)]',
              'text-gray-900 dark:text-white',
              'placeholder:text-gray-400',
              'focus:outline-none focus:ring-2',
              'transition-colors'
            )}
          />
          {missingRequired.includes('name') && (
            <p className="mt-2 text-xs text-red-500">
              Name is required
            </p>
          )}
        </div>

        {/* Blueprint Inputs */}
        <BlueprintInputs
          inputs={blueprint.metadata.input}
          values={inputValues}
          onChange={setInputValue}
          missingRequired={missingRequired}
        />

        {/* Submit Error */}
        {submitError && (
          <div
            className={cn(
              'rounded-[20px] p-4',
              'bg-red-50/50 dark:bg-red-900/20',
              'border border-red-200/50 dark:border-red-800/30'
            )}
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-600 dark:text-red-400">
                {submitError}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BlueprintCreateEditor;

'use client';

import React, { useState } from 'react';
import type { HassEntity } from '@/types/ha';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { useUpdateControl } from '../hooks/useUpdateControl';

export interface WoowUpdateEntityControlsProps {
  entity: HassEntity;
}

/**
 * WoowUpdateEntityControls - HA Core logic + Woowtech visual styling
 *
 * Control component for update entities.
 * Shows available updates with install/skip options.
 *
 * Visual Design:
 * - Glass morphism card with backdrop blur
 * - Woowtech blue (#6183FC) accent
 * - Progress indicator for updates
 * - 20px border radius, Outfit/DM Sans fonts
 */
export function WoowUpdateEntityControls({
  entity,
}: WoowUpdateEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const {
    friendlyName,
    title,
    hasUpdate,
    isUnavailable,
    installedVersion,
    latestVersion,
    releaseSummary,
    releaseUrl,
    skippedVersion,
    inProgress,
    progressPercent,
    supportsInstall,
    supportsBackup,
    entityPicture,
    install,
    skip,
    clearSkipped,
  } = useUpdateControl({ entity, callService });

  const [createBackup, setCreateBackup] = useState(false);

  const handleInstall = async () => {
    if (isUnavailable || inProgress) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([10, 50, 10]);
    }
    await install(undefined, supportsBackup ? createBackup : undefined);
  };

  const handleSkip = async () => {
    if (isUnavailable) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    await skip();
  };

  const handleClearSkipped = async () => {
    if (isUnavailable) return;
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    await clearSkipped();
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Update info card */}
      <div
        className="p-5 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
        style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center gap-4">
          {/* Entity picture or icon */}
          {entityPicture ? (
            <img
              src={entityPicture}
              alt={title ?? friendlyName}
              className="w-12 h-12 rounded-xl object-cover"
            />
          ) : (
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              hasUpdate ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'
            }`}>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="font-medium text-lg text-[var(--color-text-primary)] truncate font-['Outfit',sans-serif]">
              {title ?? friendlyName}
            </div>
            <div className={`text-sm ${hasUpdate ? 'text-amber-500' : 'text-emerald-500'}`}>
              {isUnavailable ? 'Unavailable' : hasUpdate ? 'Update Available' : 'Up to Date'}
            </div>
          </div>

          {/* Update badge */}
          {hasUpdate && !inProgress && (
            <div className="px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-500 text-sm font-medium">
              New
            </div>
          )}
        </div>

        {/* Version info */}
        <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/10 space-y-2">
          {installedVersion && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-text-tertiary)]">Installed</span>
              <span className="font-mono text-[var(--color-text-secondary)]">{installedVersion}</span>
            </div>
          )}
          {latestVersion && hasUpdate && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-text-tertiary)]">Latest</span>
              <span className="font-mono text-emerald-500 font-medium">{latestVersion}</span>
            </div>
          )}
        </div>
      </div>

      {/* Progress indicator */}
      {inProgress && (
        <div
          className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="flex items-center gap-3 mb-3">
            <svg className="w-5 h-5 text-[var(--color-woow-blue)] animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="text-sm font-medium text-[var(--color-text-primary)]">Installing update...</span>
          </div>
          {progressPercent !== undefined && (
            <div className="relative h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-[var(--color-woow-blue)] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Release summary */}
      {releaseSummary && hasUpdate && !inProgress && (
        <div
          className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="text-sm font-medium text-[var(--color-text-secondary)] mb-2 font-['Outfit',sans-serif]">
            Release Notes
          </div>
          <div className="text-sm text-[var(--color-text-primary)] line-clamp-4">
            {releaseSummary}
          </div>
          {releaseUrl && (
            <a
              href={releaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-sm text-[var(--color-woow-blue)] hover:underline"
            >
              Read more
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      )}

      {/* Backup option */}
      {supportsBackup && hasUpdate && !inProgress && (
        <div
          className="p-4 rounded-[20px] bg-white/70 dark:bg-white/5 backdrop-blur-xl"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-[var(--color-text-primary)]">Create backup before update</span>
            <button
              onClick={() => setCreateBackup(!createBackup)}
              className={`relative w-12 h-7 rounded-full transition-all duration-200 ${
                createBackup ? 'bg-[var(--color-woow-blue)]' : 'bg-black/10 dark:bg-white/20'
              }`}
            >
              <span
                className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-200 ${
                  createBackup ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </label>
        </div>
      )}

      {/* Action buttons */}
      {hasUpdate && supportsInstall && !inProgress && (
        <div className="flex gap-3">
          <button
            onClick={handleSkip}
            disabled={isUnavailable}
            className="p-4 rounded-[20px] font-medium text-[var(--color-text-secondary)] bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 transition-all duration-200 active:scale-[0.98]"
          >
            Skip
          </button>
          <button
            onClick={handleInstall}
            disabled={isUnavailable}
            className="flex-1 p-4 rounded-[20px] font-medium text-white bg-[var(--color-woow-blue)] hover:bg-[var(--color-woow-blue-hover)] transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98]"
            style={{ boxShadow: '0 4px 24px rgba(97, 131, 252, 0.3)' }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Install Update</span>
          </button>
        </div>
      )}

      {/* Skipped version notice */}
      {skippedVersion && !hasUpdate && (
        <div
          className="p-4 rounded-[20px] bg-amber-500/10"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-amber-600 dark:text-amber-400">
                Version {skippedVersion} was skipped
              </div>
            </div>
            <button
              onClick={handleClearSkipped}
              className="text-sm text-amber-600 dark:text-amber-400 hover:underline"
            >
              Undo
            </button>
          </div>
        </div>
      )}

      {/* Up to date message */}
      {!hasUpdate && !skippedVersion && !isUnavailable && (
        <div
          className="p-4 rounded-[20px] bg-emerald-500/10 text-center"
          style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)' }}
        >
          <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-medium">You&apos;re up to date!</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default WoowUpdateEntityControls;

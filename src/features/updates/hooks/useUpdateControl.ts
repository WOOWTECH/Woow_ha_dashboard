'use client';

import { useCallback } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useUpdateControl - HA Core compatible update entity control hook
 *
 * Provides update entity control logic matching HA Core behavior.
 * Update entities show available software/firmware updates.
 */

// HA Core UpdateEntityFeature flags
export enum UpdateEntityFeature {
  INSTALL = 1,
  SPECIFIC_VERSION = 2,
  PROGRESS = 4,
  BACKUP = 8,
  RELEASE_NOTES = 16,
}

export interface UpdateAttributes {
  friendly_name?: string;
  title?: string;
  installed_version?: string;
  latest_version?: string;
  release_summary?: string;
  release_url?: string;
  skipped_version?: string;
  in_progress?: boolean | number;
  auto_update?: boolean;
  supported_features?: number;
  entity_picture?: string;
}

export interface UseUpdateControlOptions {
  entity?: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseUpdateControlReturn {
  // State
  state: string;
  isOn: boolean;
  hasUpdate: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  title?: string;
  installedVersion?: string;
  latestVersion?: string;
  releaseSummary?: string;
  releaseUrl?: string;
  skippedVersion?: string;
  inProgress: boolean;
  progressPercent?: number;
  autoUpdate?: boolean;
  entityPicture?: string;

  // Feature flags
  supportsInstall: boolean;
  supportsSpecificVersion: boolean;
  supportsProgress: boolean;
  supportsBackup: boolean;
  supportsReleaseNotes: boolean;

  // Actions
  install: (version?: string, backup?: boolean) => Promise<void>;
  skip: () => Promise<void>;
  clearSkipped: () => Promise<void>;
}

function supportsFeature(features: number, feature: UpdateEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useUpdateControl({
  entity,
  callService,
}: UseUpdateControlOptions): UseUpdateControlReturn {
  const attrs = entity?.attributes as UpdateAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? 'off';
  const isOn = state === 'on';
  const hasUpdate = isOn;
  const isUnavailable = state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Update';

  // Progress handling
  const inProgressAttr = attrs?.in_progress;
  const inProgress = typeof inProgressAttr === 'boolean' ? inProgressAttr : typeof inProgressAttr === 'number';
  const progressPercent = typeof inProgressAttr === 'number' ? inProgressAttr : undefined;

  // Feature flags
  const supportsInstall = supportsFeature(supportedFeatures, UpdateEntityFeature.INSTALL);
  const supportsSpecificVersion = supportsFeature(supportedFeatures, UpdateEntityFeature.SPECIFIC_VERSION);
  const supportsProgress = supportsFeature(supportedFeatures, UpdateEntityFeature.PROGRESS);
  const supportsBackup = supportsFeature(supportedFeatures, UpdateEntityFeature.BACKUP);
  const supportsReleaseNotes = supportsFeature(supportedFeatures, UpdateEntityFeature.RELEASE_NOTES);

  // Actions with error handling
  const install = useCallback(async (version?: string, backup?: boolean) => {
    if (!entity) return;
    try {
      const data: Record<string, unknown> = {};
      if (version && supportsSpecificVersion) {
        data.version = version;
      }
      if (backup !== undefined && supportsBackup) {
        data.backup = backup;
      }
      await callService('update', 'install', data, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to install update:', error);
      throw error;
    }
  }, [entity, callService, supportsSpecificVersion, supportsBackup]);

  const skip = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('update', 'skip', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to skip update:', error);
      throw error;
    }
  }, [entity, callService]);

  const clearSkipped = useCallback(async () => {
    if (!entity) return;
    try {
      await callService('update', 'clear_skipped', {}, { entity_id: entity.entity_id });
    } catch (error) {
      console.error('Failed to clear skipped update:', error);
      throw error;
    }
  }, [entity, callService]);

  return {
    // State
    state,
    isOn,
    hasUpdate,
    isUnavailable,
    friendlyName,

    // Attributes
    title: attrs?.title,
    installedVersion: attrs?.installed_version,
    latestVersion: attrs?.latest_version,
    releaseSummary: attrs?.release_summary,
    releaseUrl: attrs?.release_url,
    skippedVersion: attrs?.skipped_version,
    inProgress,
    progressPercent,
    autoUpdate: attrs?.auto_update,
    entityPicture: attrs?.entity_picture,

    // Feature flags
    supportsInstall,
    supportsSpecificVersion,
    supportsProgress,
    supportsBackup,
    supportsReleaseNotes,

    // Actions
    install,
    skip,
    clearSkipped,
  };
}

export default useUpdateControl;

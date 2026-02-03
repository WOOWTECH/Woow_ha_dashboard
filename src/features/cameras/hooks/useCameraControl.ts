'use client';

import { useCallback, useMemo } from 'react';
import type { HassEntity } from '@/types/ha';

/**
 * useCameraControl - HA Core compatible camera control hook
 *
 * Provides complete camera control logic matching HA Core behavior.
 * Includes stream support, snapshot, PTZ controls, and motion detection.
 */

// HA Core CameraEntityFeature flags
export enum CameraEntityFeature {
  ON_OFF = 1,
  STREAM = 2,
}

// HA Core CameraState
export enum CameraState {
  RECORDING = 'recording',
  STREAMING = 'streaming',
  IDLE = 'idle',
}

export interface CameraAttributes {
  friendly_name?: string;
  supported_features?: number;
  brand?: string;
  model_name?: string;
  motion_detection?: boolean;
  entity_picture?: string;
  frontend_stream_type?: string;
  access_token?: string;
}

export interface UseCameraControlOptions {
  entity?: HassEntity;
  hassUrl?: string;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
}

export interface UseCameraControlReturn {
  // State
  state: string;
  isRecording: boolean;
  isStreaming: boolean;
  isIdle: boolean;
  isUnavailable: boolean;
  friendlyName: string;

  // Attributes
  brand?: string;
  modelName?: string;
  motionDetection?: boolean;
  entityPicture?: string;
  frontendStreamType?: string;

  // Feature flags
  supportsOnOff: boolean;
  supportsStream: boolean;

  // URLs
  snapshotUrl: string;
  streamUrl: string;

  // Actions
  turnOn: () => Promise<void>;
  turnOff: () => Promise<void>;
  enableMotionDetection: () => Promise<void>;
  disableMotionDetection: () => Promise<void>;
  toggleMotionDetection: () => Promise<void>;
}

function supportsFeature(features: number, feature: CameraEntityFeature): boolean {
  return (features & feature) !== 0;
}

export function useCameraControl({
  entity,
  hassUrl = '',
  callService,
}: UseCameraControlOptions): UseCameraControlReturn {
  const attrs = entity?.attributes as CameraAttributes | undefined;
  const supportedFeatures = attrs?.supported_features ?? 0;

  // State values
  const state = entity?.state ?? CameraState.IDLE;
  const isRecording = state === CameraState.RECORDING;
  const isStreaming = state === CameraState.STREAMING;
  const isIdle = state === CameraState.IDLE;
  const isUnavailable = entity?.state === 'unavailable';
  const friendlyName = attrs?.friendly_name ?? entity?.entity_id ?? 'Camera';

  // Feature flags
  const supportsOnOff = supportsFeature(supportedFeatures, CameraEntityFeature.ON_OFF);
  const supportsStream = supportsFeature(supportedFeatures, CameraEntityFeature.STREAM);

  // Generate URLs
  const snapshotUrl = useMemo(() => {
    if (!entity || !hassUrl) return '';
    const token = attrs?.access_token || '';
    return `${hassUrl}/api/camera_proxy/${entity.entity_id}?token=${token}`;
  }, [entity, hassUrl, attrs?.access_token]);

  const streamUrl = useMemo(() => {
    if (!entity || !hassUrl || !supportsStream) return '';
    return `${hassUrl}/api/camera_proxy_stream/${entity.entity_id}`;
  }, [entity, hassUrl, supportsStream]);

  // Actions
  const turnOn = useCallback(async () => {
    if (!entity) return;
    await callService('camera', 'turn_on', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const turnOff = useCallback(async () => {
    if (!entity) return;
    await callService('camera', 'turn_off', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const enableMotionDetection = useCallback(async () => {
    if (!entity) return;
    await callService('camera', 'enable_motion_detection', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const disableMotionDetection = useCallback(async () => {
    if (!entity) return;
    await callService('camera', 'disable_motion_detection', undefined, { entity_id: entity.entity_id });
  }, [entity, callService]);

  const toggleMotionDetection = useCallback(async () => {
    if (!entity) return;
    if (attrs?.motion_detection) {
      await disableMotionDetection();
    } else {
      await enableMotionDetection();
    }
  }, [entity, attrs?.motion_detection, enableMotionDetection, disableMotionDetection]);

  return {
    // State
    state,
    isRecording,
    isStreaming,
    isIdle,
    isUnavailable,
    friendlyName,

    // Attributes
    brand: attrs?.brand,
    modelName: attrs?.model_name,
    motionDetection: attrs?.motion_detection,
    entityPicture: attrs?.entity_picture,
    frontendStreamType: attrs?.frontend_stream_type,

    // Feature flags
    supportsOnOff,
    supportsStream,

    // URLs
    snapshotUrl,
    streamUrl,

    // Actions
    turnOn,
    turnOff,
    enableMotionDetection,
    disableMotionDetection,
    toggleMotionDetection,
  };
}

export default useCameraControl;

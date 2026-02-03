'use client';

import React, { useState } from 'react';
import { Plus, Camera } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { HassEntity } from '@/types/ha';
import type { SceneEntityState, EditorMode } from '../hooks/useSceneEditor';
import { SceneEntityCard } from './SceneEntityCard';
import { SceneReviewControls } from './SceneReviewControls';
import { SceneEntityPicker } from './SceneEntityPicker';
import { SceneEntityPopup } from './SceneEntityPopup';

interface SceneEntityListProps {
  mode: EditorMode;
  selectedEntities: SceneEntityState[];
  availableEntities: HassEntity[];
  getCurrentEntity: (entityId: string) => HassEntity | undefined;
  onAddEntity: (entity: HassEntity) => void;
  onRemoveEntity: (entityId: string) => void;
  onUpdateEntityState: (entityId: string, updates: Partial<SceneEntityState>) => void;
  onCaptureStates: () => void;
}

export function SceneEntityList({
  mode,
  selectedEntities,
  availableEntities,
  getCurrentEntity,
  onAddEntity,
  onRemoveEntity,
  onUpdateEntityState,
  onCaptureStates,
}: SceneEntityListProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [popupEntity, setPopupEntity] = useState<HassEntity | null>(null);

  const handleEntityTap = (entityState: SceneEntityState) => {
    if (mode === 'live') {
      const entity = getCurrentEntity(entityState.entity_id);
      if (entity) {
        setPopupEntity(entity);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Actions bar */}
      <div
        className={cn(
          'rounded-[20px] p-4',
          'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
          'border border-transparent',
          'shadow-lg'
        )}
      >
        <div className="flex flex-wrap gap-3">
          {/* Add Entity button */}
          <button
            onClick={() => setShowPicker(true)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl',
              'bg-[var(--color-woow-blue)]/10 text-[var(--color-woow-blue)]',
              'hover:bg-[var(--color-woow-blue)]/20',
              'font-medium transition-colors'
            )}
          >
            <Plus className="w-5 h-5" />
            Add Entity
            <span className="text-sm opacity-70">({availableEntities.length})</span>
          </button>

          {/* Capture States button (Live mode only) */}
          {mode === 'live' && selectedEntities.length > 0 && (
            <button
              onClick={onCaptureStates}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-xl',
                'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                'hover:bg-emerald-500/20',
                'font-medium transition-colors'
              )}
            >
              <Camera className="w-5 h-5" />
              Capture States
            </button>
          )}
        </div>
      </div>

      {/* Entity list */}
      {selectedEntities.length === 0 ? (
        <div
          className={cn(
            'rounded-[20px] p-12',
            'bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl',
            'border-2 border-dashed border-gray-300/50 dark:border-gray-600/50',
            'text-center'
          )}
        >
          <div className="max-w-xs mx-auto">
            <div
              className={cn(
                'w-16 h-16 mx-auto mb-4 rounded-2xl',
                'bg-[var(--color-woow-blue)]/10',
                'flex items-center justify-center'
              )}
            >
              <Plus className="w-8 h-8 text-[var(--color-woow-blue)]" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No entities yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Add entities to define what states this scene will set when activated.
            </p>
            <button
              onClick={() => setShowPicker(true)}
              className={cn(
                'px-6 py-3 rounded-xl',
                'bg-[var(--color-woow-blue)] text-white font-medium',
                'hover:bg-[var(--color-woow-blue)]/90',
                'transition-colors'
              )}
            >
              Add First Entity
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {mode === 'live' ? (
            // Live mode: compact cards that open popup on tap
            selectedEntities.map((entityState) => (
              <SceneEntityCard
                key={entityState.entity_id}
                entityState={entityState}
                currentEntity={getCurrentEntity(entityState.entity_id)}
                mode={mode}
                onTap={() => handleEntityTap(entityState)}
                onRemove={() => onRemoveEntity(entityState.entity_id)}
              />
            ))
          ) : (
            // Review mode: expanded controls for adjusting values
            selectedEntities.map((entityState) => (
              <SceneReviewControls
                key={entityState.entity_id}
                entityState={entityState}
                currentEntity={getCurrentEntity(entityState.entity_id)}
                onUpdate={(updates) => onUpdateEntityState(entityState.entity_id, updates)}
                onRemove={() => onRemoveEntity(entityState.entity_id)}
              />
            ))
          )}
        </div>
      )}

      {/* Entity Picker Modal */}
      <SceneEntityPicker
        isOpen={showPicker}
        onClose={() => setShowPicker(false)}
        availableEntities={availableEntities}
        onSelect={onAddEntity}
      />

      {/* Entity Control Popup (Live mode) */}
      <SceneEntityPopup
        isOpen={!!popupEntity}
        onClose={() => setPopupEntity(null)}
        entity={popupEntity}
      />
    </div>
  );
}

export default SceneEntityList;

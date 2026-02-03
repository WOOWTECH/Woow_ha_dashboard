'use client';

import React, { useEffect } from 'react';
import { cn } from '@/lib/utils/cn';
import { useSceneEditor } from '../hooks/useSceneEditor';
import { SceneEditorHeader } from './SceneEditorHeader';
import { SceneMetadataCard } from './SceneMetadataCard';
import { SceneModeToggle } from './SceneModeToggle';
import { SceneEntityList } from './SceneEntityList';

interface SceneEditorProps {
  sceneId?: string; // For editing existing scene
  initialEntityId?: string; // Pre-populate with this entity
}

export function SceneEditor({ sceneId, initialEntityId }: SceneEditorProps) {
  const editor = useSceneEditor({ sceneId, initialEntityId });

  // Warn on navigation with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (editor.isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [editor.isDirty]);

  const canSave = editor.name.trim().length > 0 && editor.selectedEntities.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Background ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-[var(--color-woow-blue)]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <SceneEditorHeader
        name={editor.name}
        isEditing={editor.isEditing}
        isDirty={editor.isDirty}
        isSubmitting={editor.isSubmitting}
        canSave={canSave}
        onSave={editor.save}
        onApply={editor.apply}
        onDelete={editor.deleteScene}
      />

      {/* Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Error message */}
        {editor.error && (
          <div
            className={cn(
              'rounded-[20px] p-4',
              'bg-red-500/10 border border-red-500/20',
              'text-red-600 dark:text-red-400'
            )}
          >
            {editor.error}
          </div>
        )}

        {/* Metadata card */}
        <SceneMetadataCard
          name={editor.name}
          onNameChange={editor.setName}
          icon={editor.icon}
          onIconChange={editor.setIcon}
        />

        {/* Mode toggle */}
        <SceneModeToggle
          mode={editor.mode}
          onModeChange={editor.setMode}
          entityCount={editor.selectedEntities.length}
        />

        {/* Entity list */}
        <SceneEntityList
          mode={editor.mode}
          selectedEntities={editor.selectedEntities}
          availableEntities={editor.availableEntities}
          getCurrentEntity={editor.getCurrentEntity}
          onAddEntity={editor.addEntity}
          onRemoveEntity={editor.removeEntity}
          onUpdateEntityState={editor.updateEntityState}
          onCaptureStates={editor.captureStates}
        />
      </main>
    </div>
  );
}

export default SceneEditor;

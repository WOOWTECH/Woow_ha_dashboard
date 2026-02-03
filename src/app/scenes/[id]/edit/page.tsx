'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { SceneEditor } from '@/features/scenes/components/SceneEditor';

function SceneEditContent() {
  const params = useParams();
  const sceneId = decodeURIComponent(params.id as string);

  return <SceneEditor sceneId={sceneId} />;
}

export default function SceneEditPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Loading scene...</div>
        </div>
      }
    >
      <SceneEditContent />
    </Suspense>
  );
}

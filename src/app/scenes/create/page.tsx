'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { SceneEditor } from '@/features/scenes/components/SceneEditor';

function SceneCreateContent() {
  const searchParams = useSearchParams();
  const initialEntityId = searchParams.get('entity') || undefined;

  return <SceneEditor initialEntityId={initialEntityId} />;
}

export default function SceneCreatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      }
    >
      <SceneCreateContent />
    </Suspense>
  );
}

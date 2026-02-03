'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { BlueprintCreateEditor } from '@/features/blueprints/components';

function BlueprintCreateContent() {
  const params = useParams();
  const blueprintPath = decodeURIComponent(params.id as string);

  return <BlueprintCreateEditor blueprintPath={blueprintPath} />;
}

export default function BlueprintCreatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Loading blueprint...</div>
        </div>
      }
    >
      <BlueprintCreateContent />
    </Suspense>
  );
}

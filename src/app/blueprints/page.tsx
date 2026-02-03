'use client';

import React, { Suspense } from 'react';
import { BlueprintList } from '@/features/blueprints/components';

function BlueprintListContent() {
  return <BlueprintList />;
}

export default function BlueprintsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
          <div className="text-gray-500 dark:text-gray-400">Loading blueprints...</div>
        </div>
      }
    >
      <BlueprintListContent />
    </Suspense>
  );
}

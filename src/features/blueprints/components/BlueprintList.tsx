'use client';

import React, { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Search, RefreshCw, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { useBlueprints } from '../hooks/useBlueprints';
import { BlueprintCard } from './BlueprintCard';
import { BlueprintTypeTabs } from './BlueprintTypeTabs';
import type { BlueprintDomain } from '../types';

interface BlueprintListProps {
  embedded?: boolean;
}

export function BlueprintList({ embedded = false }: BlueprintListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get initial type from URL query
  const initialType = (searchParams.get('type') as BlueprintDomain) || 'automation';
  const [activeType, setActiveType] = useState<BlueprintDomain | 'all'>(initialType);
  const [search, setSearch] = useState('');

  const {
    automationBlueprints,
    scriptBlueprints,
    isLoading,
    error,
    refetch,
  } = useBlueprints();

  // Handle type change and update URL
  const handleTypeChange = (type: BlueprintDomain | 'all') => {
    setActiveType(type);
    if (type !== 'all') {
      router.replace(`/blueprints?type=${type}`, { scroll: false });
    } else {
      router.replace('/blueprints', { scroll: false });
    }
  };

  // Filter blueprints by type and search
  const filteredBlueprints = useMemo(() => {
    let blueprints =
      activeType === 'automation'
        ? automationBlueprints
        : activeType === 'script'
          ? scriptBlueprints
          : [...automationBlueprints, ...scriptBlueprints];

    if (search.trim()) {
      const searchLower = search.toLowerCase();
      blueprints = blueprints.filter(
        (bp) =>
          bp.metadata.name.toLowerCase().includes(searchLower) ||
          bp.metadata.description?.toLowerCase().includes(searchLower)
      );
    }

    return blueprints;
  }, [automationBlueprints, scriptBlueprints, activeType, search]);

  return (
    <div className={cn(
      embedded
        ? "h-full overflow-y-auto"
        : "min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800"
    )}>
      <div className={cn("max-w-4xl mx-auto", embedded ? "p-4" : "p-4 sm:p-6")}>
        {/* Header - Only show when not embedded */}
        {!embedded && (
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => router.back()}
              aria-label="Go back"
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
              Blueprints
            </h1>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-4">
          <BlueprintTypeTabs
            activeType={activeType}
            onTypeChange={handleTypeChange}
            automationCount={automationBlueprints.length}
            scriptCount={scriptBlueprints.length}
          />
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <label htmlFor="blueprint-search" className="sr-only">
            Search blueprints
          </label>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
          <input
            id="blueprint-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blueprints..."
            className={cn(
              'w-full pl-12 pr-4 py-3.5 rounded-[20px]',
              'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
              'border border-transparent',
              'text-gray-900 dark:text-white',
              'placeholder:text-gray-400',
              'focus:outline-none focus:ring-2 focus:ring-[var(--color-woow-blue)]'
            )}
          />
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-[var(--color-woow-blue)] animate-spin" />
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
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
              Failed to load blueprints
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
              {error}
            </p>
            <button
              onClick={refetch}
              className={cn(
                'px-4 py-2 rounded-xl',
                'bg-[var(--color-woow-blue)] text-white',
                'font-medium text-sm',
                'hover:bg-[var(--color-woow-blue)]/90',
                'transition-colors'
              )}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredBlueprints.length === 0 && (
          <div
            className={cn(
              'flex flex-col items-center justify-center py-16 px-4',
              'rounded-[20px]',
              'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
              'border border-transparent'
            )}
          >
            <div
              className={cn(
                'w-16 h-16 rounded-2xl mb-4',
                'bg-gray-100 dark:bg-gray-800',
                'flex items-center justify-center'
              )}
            >
              <span
                className="material-symbols-rounded text-gray-400"
                style={{ fontSize: '32px' }}
              >
                smart_toy
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {search ? 'No blueprints found' : 'No blueprints available'}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              {search
                ? 'Try adjusting your search terms'
                : 'Import blueprints from Home Assistant to get started'}
            </p>
          </div>
        )}

        {/* Blueprint Grid */}
        {!isLoading && !error && filteredBlueprints.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredBlueprints.map((blueprint, index) => (
                <BlueprintCard
                  key={blueprint.path}
                  blueprint={blueprint}
                  index={index}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Footer count */}
        {!isLoading && !error && filteredBlueprints.length > 0 && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {filteredBlueprints.length} blueprint
              {filteredBlueprints.length !== 1 ? 's' : ''} available
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default BlueprintList;

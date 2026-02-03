'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import type { BlueprintDomain } from '../types';

interface BlueprintTypeTabsProps {
  activeType: BlueprintDomain | 'all';
  onTypeChange: (type: BlueprintDomain | 'all') => void;
  automationCount: number;
  scriptCount: number;
}

const tabs: { key: BlueprintDomain | 'all'; label: string }[] = [
  { key: 'automation', label: 'Automations' },
  { key: 'script', label: 'Scripts' },
];

export function BlueprintTypeTabs({
  activeType,
  onTypeChange,
  automationCount,
  scriptCount,
}: BlueprintTypeTabsProps) {
  const getCount = (key: BlueprintDomain | 'all') => {
    if (key === 'automation') return automationCount;
    if (key === 'script') return scriptCount;
    return automationCount + scriptCount;
  };

  return (
    <div
      role="tablist"
      aria-label="Blueprint types"
      className={cn(
        'flex gap-2 p-1.5',
        'rounded-[20px]',
        'bg-gray-100/80 dark:bg-gray-800/80',
        'backdrop-blur-sm'
      )}
    >
      {tabs.map((tab) => {
        const isActive = activeType === tab.key;
        const count = getCount(tab.key);

        return (
          <button
            key={tab.key}
            role="tab"
            aria-selected={isActive}
            aria-controls={`${tab.key}-panel`}
            onClick={() => onTypeChange(tab.key)}
            className={cn(
              'relative flex-1 px-4 py-2.5 rounded-xl',
              'text-sm font-medium',
              'transition-colors duration-200',
              isActive
                ? 'text-gray-900 dark:text-white'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            {isActive && (
              <motion.div
                layoutId="blueprint-tab-active"
                className={cn(
                  'absolute inset-0 rounded-xl',
                  'bg-white dark:bg-gray-700',
                  'shadow-sm'
                )}
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-2">
              {tab.label}
              <span
                className={cn(
                  'px-2 py-0.5 rounded-md text-xs',
                  isActive
                    ? 'bg-[var(--color-woow-blue)]/10 text-[var(--color-woow-blue)]'
                    : 'bg-gray-200/50 dark:bg-gray-600/50 text-gray-500 dark:text-gray-400'
                )}
              >
                {count}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default BlueprintTypeTabs;

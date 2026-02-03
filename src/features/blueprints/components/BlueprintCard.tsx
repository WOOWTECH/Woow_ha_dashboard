'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { Blueprint } from '../types';
import { countInputs, getBlueprintIcon } from '../types';

interface BlueprintCardProps {
  blueprint: Blueprint;
  index?: number;
}

export function BlueprintCard({ blueprint, index = 0 }: BlueprintCardProps) {
  const { metadata, path } = blueprint;
  const inputCount = countInputs(metadata.input);
  const encodedPath = encodeURIComponent(path);
  const iconName = getBlueprintIcon(metadata.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link href={`/blueprints/${encodedPath}/create?domain=${metadata.domain}`}>
        <div
          className={cn(
            'group relative overflow-hidden',
            'rounded-[20px] p-5',
            'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
            'border border-transparent',
            'shadow-lg hover:shadow-xl',
            'transition-all duration-300',
            'hover:scale-[1.02] hover:border-[var(--color-woow-blue)]/30'
          )}
        >
          {/* Icon and Title */}
          <div className="flex items-start gap-3 mb-3">
            <div
              className={cn(
                'flex-shrink-0 w-10 h-10 rounded-xl',
                'bg-[var(--color-woow-blue)]/10',
                'flex items-center justify-center',
                'group-hover:bg-[var(--color-woow-blue)]/20',
                'transition-colors'
              )}
            >
              <span
                className="material-symbols-rounded text-[var(--color-woow-blue)]"
                style={{ fontSize: '20px' }}
              >
                {iconName}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                {metadata.name}
              </h3>
              <span
                className={cn(
                  'inline-block px-2 py-0.5 rounded-md text-xs font-medium mt-1',
                  metadata.domain === 'automation'
                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                    : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                )}
              >
                {metadata.domain === 'automation' ? 'Automation' : 'Script'}
              </span>
            </div>
          </div>

          {/* Description */}
          {metadata.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
              {metadata.description}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
              <Layers className="w-4 h-4" />
              <span>{inputCount} input{inputCount !== 1 ? 's' : ''}</span>
            </div>
            <div
              className={cn(
                'flex items-center gap-1.5 text-sm font-medium',
                'text-[var(--color-woow-blue)]',
                'opacity-0 group-hover:opacity-100',
                'translate-x-2 group-hover:translate-x-0',
                'transition-all duration-300'
              )}
            >
              <span>Use This</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default BlueprintCard;

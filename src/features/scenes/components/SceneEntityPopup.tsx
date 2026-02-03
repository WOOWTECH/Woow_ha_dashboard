'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { DomainControls } from '@/components/entities/EntityMoreInfo/DomainControls';
import type { HassEntity } from '@/types/ha';

interface SceneEntityPopupProps {
  isOpen: boolean;
  onClose: () => void;
  entity: HassEntity | null;
}

export function SceneEntityPopup({
  isOpen,
  onClose,
  entity,
}: SceneEntityPopupProps) {
  if (typeof document === 'undefined') return null;

  const friendlyName = entity
    ? (entity.attributes?.friendly_name as string) ||
      entity.entity_id.split('.')[1].replace(/_/g, ' ')
    : '';
  const domain = entity ? entity.entity_id.split('.')[0] : '';

  return createPortal(
    <AnimatePresence>
      {isOpen && entity && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn(
              'w-full max-w-sm overflow-hidden',
              'rounded-[20px]',
              'bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl',
              'border border-transparent',
              'shadow-2xl'
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate capitalize">
                    {friendlyName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {domain} · {entity.state}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className={cn(
                    'p-2 rounded-xl',
                    'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300',
                    'hover:bg-gray-100/50 dark:hover:bg-gray-800/50',
                    'transition-colors'
                  )}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Entity Controls */}
            <div className="p-4">
              <div
                className={cn(
                  'rounded-2xl p-4',
                  'bg-white/50 dark:bg-gray-800/50',
                  'border border-transparent'
                )}
              >
                <DomainControls entity={entity} />
              </div>
            </div>

            {/* Footer hint */}
            <div className="px-4 pb-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                Changes apply to Home Assistant immediately
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default SceneEntityPopup;

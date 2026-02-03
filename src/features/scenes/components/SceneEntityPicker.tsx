'use client';

import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Plus } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { HassEntity } from '@/types/ha';

interface SceneEntityPickerProps {
  isOpen: boolean;
  onClose: () => void;
  availableEntities: HassEntity[];
  onSelect: (entity: HassEntity) => void;
}

export function SceneEntityPicker({
  isOpen,
  onClose,
  availableEntities,
  onSelect,
}: SceneEntityPickerProps) {
  const [search, setSearch] = useState('');

  // Filter and group entities
  const filteredEntities = useMemo(() => {
    let filtered = availableEntities;

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter((e) => {
        const name = (e.attributes.friendly_name as string) || e.entity_id;
        return (
          name.toLowerCase().includes(searchLower) ||
          e.entity_id.toLowerCase().includes(searchLower)
        );
      });
    }

    return filtered;
  }, [availableEntities, search]);

  // Group by domain
  const groupedEntities = useMemo(() => {
    const groups: Record<string, HassEntity[]> = {};
    filteredEntities.forEach((entity) => {
      const domain = entity.entity_id.split('.')[0];
      if (!groups[domain]) groups[domain] = [];
      groups[domain].push(entity);
    });
    // Sort domains alphabetically
    return Object.fromEntries(
      Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))
    );
  }, [filteredEntities]);

  const handleSelect = (entity: HassEntity) => {
    onSelect(entity);
    // Don't close - allow adding multiple entities
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className={cn(
              'w-full max-w-md max-h-[70vh] overflow-hidden',
              'rounded-[20px]',
              'bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl',
              'border border-transparent',
              'shadow-2xl'
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Add Entity
                </h3>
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

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search entities..."
                  autoFocus
                  className={cn(
                    'w-full pl-10 pr-4 py-3 rounded-xl',
                    'bg-white/50 dark:bg-gray-800/50',
                    'border border-transparent',
                    'text-gray-900 dark:text-white',
                    'placeholder:text-gray-400',
                    'focus:outline-none focus:ring-2 focus:ring-[var(--color-woow-blue)]'
                  )}
                />
              </div>
            </div>

            {/* Entity List */}
            <div className="overflow-y-auto max-h-[calc(70vh-140px)] p-2">
              {Object.keys(groupedEntities).length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-500 dark:text-gray-400">
                    {search ? 'No entities found' : 'No available entities'}
                  </p>
                </div>
              ) : (
                Object.entries(groupedEntities).map(([domain, domainEntities]) => (
                  <div key={domain} className="mb-2">
                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {domain.replace(/_/g, ' ')}
                    </div>
                    <div className="space-y-1">
                      {domainEntities.map((entity) => (
                        <button
                          key={entity.entity_id}
                          onClick={() => handleSelect(entity)}
                          className={cn(
                            'w-full flex items-center gap-3 px-3 py-3 rounded-xl',
                            'text-left',
                            'hover:bg-[var(--color-woow-blue)]/10',
                            'transition-colors group'
                          )}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 dark:text-white truncate">
                              {(entity.attributes.friendly_name as string) ||
                                entity.entity_id.split('.')[1].replace(/_/g, ' ')}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                              {entity.entity_id}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                'px-2 py-1 rounded-lg text-xs font-medium',
                                entity.state === 'on' || entity.state === 'open'
                                  ? 'bg-emerald-500/10 text-emerald-600'
                                  : 'bg-gray-500/10 text-gray-500'
                              )}
                            >
                              {entity.state}
                            </span>
                            <Plus className="w-5 h-5 text-[var(--color-woow-blue)] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                {filteredEntities.length} entities available
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default SceneEntityPicker;

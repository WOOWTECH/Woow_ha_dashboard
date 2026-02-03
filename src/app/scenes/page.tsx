'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Play, Pencil, Trash2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import { MdiIcon } from '@/components/ui/MdiIcon';
import { getIconPath } from '@/components/ui/MdiIconPicker';
import { mdiPalette } from '@mdi/js';

export default function ScenesListPage() {
  const router = useRouter();
  const { entities, callService } = useHomeAssistant();

  // Get all scene entities
  const scenes = useMemo(() => {
    return Object.values(entities)
      .filter((e) => e.entity_id.startsWith('scene.'))
      .sort((a, b) => {
        const nameA = (a.attributes.friendly_name as string) || a.entity_id;
        const nameB = (b.attributes.friendly_name as string) || b.entity_id;
        return nameA.localeCompare(nameB);
      });
  }, [entities]);

  const handleActivate = async (sceneId: string) => {
    try {
      await callService('scene', 'turn_on', {}, { entity_id: sceneId });
      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate(50);
    } catch (error) {
      console.error('Failed to activate scene:', error);
    }
  };

  const handleDelete = async (sceneId: string, sceneName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${sceneName}"? This action cannot be undone.`
    );
    if (confirmed) {
      try {
        await callService('scene', 'delete', {}, { entity_id: sceneId });
      } catch (error) {
        console.error('Failed to delete scene:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Background ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-[var(--color-woow-blue)]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-b border-white/10 dark:border-slate-700/30">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className={cn(
                'p-2 rounded-xl',
                'bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm',
                'border border-transparent',
                'text-gray-600 dark:text-gray-300',
                'hover:bg-white/80 dark:hover:bg-gray-800/80',
                'transition-colors'
              )}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Scenes
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {scenes.length} scene{scenes.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <Link
            href="/scenes/create"
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl',
              'bg-[var(--color-woow-blue)] text-white font-medium',
              'hover:bg-[var(--color-woow-blue)]/90',
              'transition-colors shadow-lg shadow-[var(--color-woow-blue)]/20'
            )}
          >
            <Plus className="w-5 h-5" />
            Create Scene
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-6">
        {scenes.length === 0 ? (
          <div
            className={cn(
              'rounded-[20px] p-12',
              'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
              'border border-transparent',
              'text-center shadow-lg'
            )}
          >
            <div
              className={cn(
                'w-20 h-20 mx-auto mb-6 rounded-2xl',
                'bg-[var(--color-woow-blue)]/10',
                'flex items-center justify-center'
              )}
            >
              <MdiIcon path={mdiPalette} size={40} className="text-[var(--color-woow-blue)]" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              No scenes yet
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
              Create your first scene to set multiple entities to specific states with a single tap.
            </p>
            <Link
              href="/scenes/create"
              className={cn(
                'inline-flex items-center gap-2 px-6 py-3 rounded-xl',
                'bg-[var(--color-woow-blue)] text-white font-medium',
                'hover:bg-[var(--color-woow-blue)]/90',
                'transition-colors'
              )}
            >
              <Plus className="w-5 h-5" />
              Create Your First Scene
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {scenes.map((scene, index) => {
              const name = (scene.attributes.friendly_name as string) || scene.entity_id;
              const icon = (scene.attributes.icon as string) || 'mdi:palette';
              const entityCount = ((scene.attributes.entity_id as string[]) || []).length;

              return (
                <motion.div
                  key={scene.entity_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={cn(
                    'group rounded-[20px] p-5',
                    'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
                    'border border-transparent',
                    'shadow-lg hover:shadow-xl',
                    'transition-all'
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className={cn(
                        'w-12 h-12 rounded-2xl',
                        'bg-[var(--color-woow-blue)]/10',
                        'flex items-center justify-center flex-shrink-0'
                      )}
                    >
                      <MdiIcon
                        path={getIconPath(icon) || mdiPalette}
                        size={24}
                        className="text-[var(--color-woow-blue)]"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {entityCount} entit{entityCount !== 1 ? 'ies' : 'y'}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => handleActivate(scene.entity_id)}
                      className={cn(
                        'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl',
                        'bg-[var(--color-woow-blue)] text-white font-medium',
                        'hover:bg-[var(--color-woow-blue)]/90',
                        'transition-colors'
                      )}
                    >
                      <Play className="w-4 h-4" />
                      Activate
                    </button>
                    <Link
                      href={`/scenes/${encodeURIComponent(scene.entity_id)}/edit`}
                      className={cn(
                        'p-2.5 rounded-xl',
                        'bg-white/50 dark:bg-gray-800/50',
                        'border border-transparent',
                        'text-gray-600 dark:text-gray-300',
                        'hover:bg-white/80 dark:hover:bg-gray-800/80',
                        'transition-colors'
                      )}
                      title="Edit scene"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(scene.entity_id, name)}
                      className={cn(
                        'p-2.5 rounded-xl',
                        'bg-red-500/10 text-red-600 dark:text-red-400',
                        'hover:bg-red-500/20',
                        'transition-colors'
                      )}
                      title="Delete scene"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

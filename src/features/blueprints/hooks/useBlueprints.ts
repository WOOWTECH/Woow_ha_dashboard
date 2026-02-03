'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type {
  Blueprint,
  BlueprintDomain,
  BlueprintListResponse,
  BlueprintMetadata,
} from '../types';

export interface UseBlueprintsOptions {
  domain?: BlueprintDomain;
}

export interface UseBlueprintsReturn {
  blueprints: Blueprint[];
  automationBlueprints: Blueprint[];
  scriptBlueprints: Blueprint[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useBlueprints(
  options: UseBlueprintsOptions = {}
): UseBlueprintsReturn {
  const { connection, status } = useHomeAssistant();
  const [automationBlueprints, setAutomationBlueprints] = useState<Blueprint[]>([]);
  const [scriptBlueprints, setScriptBlueprints] = useState<Blueprint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBlueprints = useCallback(async () => {
    if (!connection || status !== 'connected') {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Fetch both automation and script blueprints in parallel
      const [automationResponse, scriptResponse] = await Promise.all([
        connection.sendMessagePromise<BlueprintListResponse>({
          type: 'blueprint/list',
          domain: 'automation',
        }),
        connection.sendMessagePromise<BlueprintListResponse>({
          type: 'blueprint/list',
          domain: 'script',
        }),
      ]);

      // Parse automation blueprints
      const parsedAutomation: Blueprint[] = [];
      if (automationResponse) {
        for (const [path, data] of Object.entries(automationResponse)) {
          if (data?.metadata) {
            parsedAutomation.push({
              path,
              metadata: {
                ...data.metadata,
                domain: 'automation',
              },
            });
          }
        }
      }

      // Parse script blueprints
      const parsedScript: Blueprint[] = [];
      if (scriptResponse) {
        for (const [path, data] of Object.entries(scriptResponse)) {
          if (data?.metadata) {
            parsedScript.push({
              path,
              metadata: {
                ...data.metadata,
                domain: 'script',
              },
            });
          }
        }
      }

      // Sort by name
      parsedAutomation.sort((a, b) =>
        a.metadata.name.localeCompare(b.metadata.name)
      );
      parsedScript.sort((a, b) =>
        a.metadata.name.localeCompare(b.metadata.name)
      );

      setAutomationBlueprints(parsedAutomation);
      setScriptBlueprints(parsedScript);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to fetch blueprints';
      setError(errorMessage);
      console.error('Failed to fetch blueprints:', err);
    } finally {
      setIsLoading(false);
    }
  }, [connection, status]);

  // Fetch on mount and when connection changes
  useEffect(() => {
    fetchBlueprints();
  }, [fetchBlueprints]);

  // Filter blueprints based on domain option
  const blueprints = useMemo(() => {
    if (options.domain === 'automation') {
      return automationBlueprints;
    }
    if (options.domain === 'script') {
      return scriptBlueprints;
    }
    // Return all if no domain specified
    return [...automationBlueprints, ...scriptBlueprints];
  }, [automationBlueprints, scriptBlueprints, options.domain]);

  return {
    blueprints,
    automationBlueprints,
    scriptBlueprints,
    isLoading,
    error,
    refetch: fetchBlueprints,
  };
}

export default useBlueprints;

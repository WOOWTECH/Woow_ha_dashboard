'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type {
  Blueprint,
  BlueprintDomain,
  BlueprintInput,
  BlueprintInputSection,
  BlueprintListResponse,
} from '../types';
import { isInputSection } from '../types';

export interface UseBlueprintCreateOptions {
  blueprintPath: string;
  domain: BlueprintDomain;
}

export interface UseBlueprintCreateReturn {
  // Blueprint data
  blueprint: Blueprint | null;
  isLoadingBlueprint: boolean;
  blueprintError: string | null;

  // Form state
  name: string;
  setName: (name: string) => void;
  inputValues: Record<string, unknown>;
  setInputValue: (key: string, value: unknown) => void;
  isDirty: boolean;

  // Actions
  create: () => Promise<void>;
  isSubmitting: boolean;
  submitError: string | null;

  // Validation
  isValid: boolean;
  missingRequired: string[];
}

// Get flat list of inputs from blueprint (handles sections)
function getFlatInputs(
  inputs?: Record<string, BlueprintInput | BlueprintInputSection>
): { key: string; input: BlueprintInput }[] {
  if (!inputs) return [];

  const flat: { key: string; input: BlueprintInput }[] = [];
  for (const [key, value] of Object.entries(inputs)) {
    if (isInputSection(value)) {
      for (const [subKey, subInput] of Object.entries(value.input)) {
        flat.push({ key: subKey, input: subInput });
      }
    } else {
      flat.push({ key, input: value });
    }
  }
  return flat;
}

// Check if an input is required (no default value)
function isInputRequired(input: BlueprintInput): boolean {
  return input.default === undefined;
}

export function useBlueprintCreate({
  blueprintPath,
  domain,
}: UseBlueprintCreateOptions): UseBlueprintCreateReturn {
  const { connection, status, callService } = useHomeAssistant();

  // Blueprint state
  const [blueprint, setBlueprint] = useState<Blueprint | null>(null);
  const [isLoadingBlueprint, setIsLoadingBlueprint] = useState(true);
  const [blueprintError, setBlueprintError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [inputValues, setInputValues] = useState<Record<string, unknown>>({});
  const [initialValues, setInitialValues] = useState<Record<string, unknown>>({});
  const [isDirty, setIsDirty] = useState(false);

  // Submit state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Fetch blueprint details
  useEffect(() => {
    async function fetchBlueprint() {
      if (!connection || status !== 'connected') {
        setIsLoadingBlueprint(false);
        return;
      }

      setIsLoadingBlueprint(true);
      setBlueprintError(null);

      try {
        // Fetch the specific blueprint
        const response = await connection.sendMessagePromise<BlueprintListResponse>({
          type: 'blueprint/list',
          domain,
        });

        if (response && response[blueprintPath]?.metadata) {
          const metadata = response[blueprintPath].metadata;
          setBlueprint({
            path: blueprintPath,
            metadata: {
              ...metadata,
              domain,
            },
          });

          // Initialize input values with defaults
          const flatInputs = getFlatInputs(metadata.input);
          const defaults: Record<string, unknown> = {};
          for (const { key, input } of flatInputs) {
            if (input.default !== undefined) {
              defaults[key] = input.default;
            }
          }
          setInputValues(defaults);
          setInitialValues(defaults);
          setIsDirty(false);
        } else {
          setBlueprintError('Blueprint not found');
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to fetch blueprint';
        setBlueprintError(errorMessage);
        console.error('Failed to fetch blueprint:', err);
      } finally {
        setIsLoadingBlueprint(false);
      }
    }

    fetchBlueprint();
  }, [connection, status, blueprintPath, domain]);

  // Set single input value
  const setInputValue = useCallback((key: string, value: unknown) => {
    setInputValues((prev) => ({
      ...prev,
      [key]: value,
    }));
    setIsDirty(true);
    setSubmitError(null);
  }, []);

  // Validation
  const { isValid, missingRequired } = useMemo(() => {
    if (!blueprint) {
      return { isValid: false, missingRequired: [] };
    }

    // Name is required
    if (!name.trim()) {
      return { isValid: false, missingRequired: ['name'] };
    }

    // Check required inputs
    const missing: string[] = [];
    const flatInputs = getFlatInputs(blueprint.metadata.input);

    for (const { key, input } of flatInputs) {
      if (isInputRequired(input)) {
        const value = inputValues[key];
        if (value === undefined || value === null || value === '') {
          missing.push(key);
        }
      }
    }

    return {
      isValid: missing.length === 0,
      missingRequired: missing,
    };
  }, [blueprint, name, inputValues]);

  // Create automation/script from blueprint
  const create = useCallback(async () => {
    if (!connection || !blueprint || !isValid) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Build the create payload
      const config = {
        alias: name.trim(),
        use_blueprint: {
          path: blueprintPath,
          input: inputValues,
        },
      };

      // Call the appropriate create endpoint
      if (domain === 'automation') {
        await connection.sendMessagePromise({
          type: 'automation/config/create',
          config,
        });
        // Reload automations
        await callService('automation', 'reload');
      } else {
        await connection.sendMessagePromise({
          type: 'script/config/create',
          config,
        });
        // Reload scripts
        await callService('script', 'reload');
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to create from blueprint';
      setSubmitError(errorMessage);
      console.error('Failed to create from blueprint:', err);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, [connection, blueprint, isValid, name, blueprintPath, inputValues, domain, callService]);

  return {
    // Blueprint data
    blueprint,
    isLoadingBlueprint,
    blueprintError,

    // Form state
    name,
    setName: (newName: string) => {
      setName(newName);
      setIsDirty(true);
      setSubmitError(null);
    },
    inputValues,
    setInputValue,
    isDirty,

    // Actions
    create,
    isSubmitting,
    submitError,

    // Validation
    isValid,
    missingRequired,
  };
}

export default useBlueprintCreate;

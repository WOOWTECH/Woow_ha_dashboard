'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { BlueprintInputField } from './BlueprintInputField';
import type { BlueprintInput, BlueprintInputSection } from '../types';
import { isInputSection } from '../types';

interface BlueprintInputsProps {
  inputs?: Record<string, BlueprintInput | BlueprintInputSection>;
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  missingRequired: string[];
}

interface SectionProps {
  title?: string;
  description?: string;
  collapsed?: boolean;
  children: React.ReactNode;
}

function Section({ title, description, collapsed: initialCollapsed = false, children }: SectionProps) {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed);

  if (!title) {
    return <>{children}</>;
  }

  return (
    <div
      className={cn(
        'rounded-[20px] overflow-hidden',
        'border border-gray-200/50 dark:border-gray-700/50'
      )}
    >
      <button
        type="button"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={cn(
          'w-full flex items-center justify-between px-4 py-3',
          'bg-gray-50/50 dark:bg-gray-800/50',
          'text-left',
          'hover:bg-gray-100/50 dark:hover:bg-gray-700/50',
          'transition-colors'
        )}
      >
        <div>
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {title}
          </h4>
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {description}
            </p>
          )}
        </div>
        {isCollapsed ? (
          <ChevronRight className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>
      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-4 space-y-4 bg-white/30 dark:bg-gray-900/30">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BlueprintInputs({
  inputs,
  values,
  onChange,
  missingRequired,
}: BlueprintInputsProps) {
  if (!inputs || Object.keys(inputs).length === 0) {
    return (
      <div
        className={cn(
          'rounded-[20px] p-6',
          'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
          'border border-transparent',
          'text-center'
        )}
      >
        <p className="text-sm text-gray-500 dark:text-gray-400">
          This blueprint has no configurable inputs
        </p>
      </div>
    );
  }

  // Group inputs by section
  const sections: {
    key: string;
    section?: BlueprintInputSection;
    inputs: { key: string; input: BlueprintInput }[];
  }[] = [];

  // Track which inputs are in sections
  const inputsInSections = new Set<string>();

  // First pass: collect sections
  for (const [key, value] of Object.entries(inputs)) {
    if (isInputSection(value)) {
      sections.push({
        key,
        section: value,
        inputs: Object.entries(value.input).map(([k, i]) => ({ key: k, input: i })),
      });
      Object.keys(value.input).forEach((k) => inputsInSections.add(k));
    }
  }

  // Second pass: collect non-section inputs
  const standaloneInputs: { key: string; input: BlueprintInput }[] = [];
  for (const [key, value] of Object.entries(inputs)) {
    if (!isInputSection(value) && !inputsInSections.has(key)) {
      standaloneInputs.push({ key, input: value });
    }
  }

  // Add standalone inputs as a "section" without title
  if (standaloneInputs.length > 0) {
    sections.unshift({
      key: '__standalone__',
      inputs: standaloneInputs,
    });
  }

  return (
    <div
      className={cn(
        'rounded-[20px] p-5',
        'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl',
        'border border-transparent',
        'shadow-lg'
      )}
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Blueprint Inputs
      </h3>

      <div className="space-y-6">
        {sections.map(({ key, section, inputs: sectionInputs }) => (
          <Section
            key={key}
            title={section?.name}
            description={section?.description}
            collapsed={section?.collapsed}
          >
            <div className="space-y-4">
              {sectionInputs.map(({ key: inputKey, input }) => {
                const isRequired = input.default === undefined;
                const hasError = missingRequired.includes(inputKey);

                return (
                  <BlueprintInputField
                    key={inputKey}
                    inputKey={inputKey}
                    input={input}
                    value={values[inputKey]}
                    onChange={(value) => onChange(inputKey, value)}
                    isRequired={isRequired}
                    hasError={hasError}
                  />
                );
              })}
            </div>
          </Section>
        ))}
      </div>
    </div>
  );
}

export default BlueprintInputs;

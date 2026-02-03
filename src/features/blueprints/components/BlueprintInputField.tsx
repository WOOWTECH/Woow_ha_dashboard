'use client';

import React, { useMemo, useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type {
  BlueprintInput,
  Selector,
  EntitySelector,
  DeviceSelector,
  AreaSelector,
  NumberSelector,
  TextSelector,
  SelectSelector,
} from '../types';
import { getSelectorType } from '../types';

interface BlueprintInputFieldProps {
  inputKey: string;
  input: BlueprintInput;
  value: unknown;
  onChange: (value: unknown) => void;
  isRequired: boolean;
  hasError: boolean;
}

export function BlueprintInputField({
  inputKey,
  input,
  value,
  onChange,
  isRequired,
  hasError,
}: BlueprintInputFieldProps) {
  const { entities, devices, areas } = useHomeAssistant();
  const selectorType = getSelectorType(input.selector);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const label = input.name || inputKey.replace(/_/g, ' ');
  const description = input.description;

  // Filter entities based on EntitySelector
  const filteredEntities = useMemo(() => {
    if (selectorType !== 'entity') return [];

    const entitySelector = (input.selector as { entity: EntitySelector }).entity;
    let result = Object.values(entities);

    if (entitySelector.domain) {
      const domains = Array.isArray(entitySelector.domain)
        ? entitySelector.domain
        : [entitySelector.domain];
      result = result.filter((e) => {
        const domain = e.entity_id.split('.')[0];
        return domains.includes(domain);
      });
    }

    if (entitySelector.device_class) {
      const deviceClasses = Array.isArray(entitySelector.device_class)
        ? entitySelector.device_class
        : [entitySelector.device_class];
      result = result.filter((e) => {
        const dc = e.attributes.device_class as string | undefined;
        return dc && deviceClasses.includes(dc);
      });
    }

    return result.sort((a, b) => {
      const nameA = (a.attributes.friendly_name as string) || a.entity_id;
      const nameB = (b.attributes.friendly_name as string) || b.entity_id;
      return nameA.localeCompare(nameB);
    });
  }, [entities, input.selector, selectorType]);

  // Filter devices based on DeviceSelector
  const filteredDevices = useMemo(() => {
    if (selectorType !== 'device') return [];

    const deviceSelector = (input.selector as { device: DeviceSelector }).device;
    let result = [...devices];

    if (deviceSelector.integration) {
      // This would require more data from registry
    }
    if (deviceSelector.manufacturer) {
      result = result.filter(
        (d) => d.manufacturer?.toLowerCase() === deviceSelector.manufacturer?.toLowerCase()
      );
    }
    if (deviceSelector.model) {
      result = result.filter(
        (d) => d.model?.toLowerCase() === deviceSelector.model?.toLowerCase()
      );
    }

    return result.sort((a, b) => {
      const nameA = a.name_by_user || a.name || a.id;
      const nameB = b.name_by_user || b.name || b.id;
      return nameA.localeCompare(nameB);
    });
  }, [devices, input.selector, selectorType]);

  const inputClasses = cn(
    'w-full px-4 py-3 rounded-xl',
    'bg-white/50 dark:bg-gray-800/50',
    'border',
    hasError
      ? 'border-red-500/50 focus:ring-red-500'
      : 'border-white/20 focus:ring-[var(--color-woow-blue)]',
    'text-gray-900 dark:text-white',
    'placeholder:text-gray-400',
    'focus:outline-none focus:ring-2',
    'transition-colors'
  );

  // Render based on selector type
  const renderInput = () => {
    // Entity selector
    if (selectorType === 'entity') {
      const entitySelector = (input.selector as { entity: EntitySelector }).entity;
      const isMultiple = entitySelector.multiple;

      if (isMultiple) {
        // Multi-select (simplified - would need a proper multi-select component)
        return (
          <select
            multiple
            value={Array.isArray(value) ? (value as string[]) : []}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions).map((o) => o.value);
              onChange(selected);
            }}
            className={cn(inputClasses, 'min-h-[120px]')}
          >
            {filteredEntities.map((entity) => (
              <option key={entity.entity_id} value={entity.entity_id}>
                {(entity.attributes.friendly_name as string) || entity.entity_id}
              </option>
            ))}
          </select>
        );
      }

      return (
        <select
          value={(value as string) || ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          className={inputClasses}
        >
          <option value="">Select entity...</option>
          {filteredEntities.map((entity) => (
            <option key={entity.entity_id} value={entity.entity_id}>
              {(entity.attributes.friendly_name as string) || entity.entity_id}
            </option>
          ))}
        </select>
      );
    }

    // Device selector
    if (selectorType === 'device') {
      const deviceSelector = (input.selector as { device: DeviceSelector }).device;
      const isMultiple = deviceSelector.multiple;

      return (
        <select
          multiple={isMultiple}
          value={isMultiple ? (Array.isArray(value) ? value : []) : ((value as string) || '')}
          onChange={(e) => {
            if (isMultiple) {
              const selected = Array.from(e.target.selectedOptions).map((o) => o.value);
              onChange(selected);
            } else {
              onChange(e.target.value || undefined);
            }
          }}
          className={cn(inputClasses, isMultiple && 'min-h-[120px]')}
        >
          {!isMultiple && <option value="">Select device...</option>}
          {filteredDevices.map((device) => (
            <option key={device.id} value={device.id}>
              {device.name_by_user || device.name || device.id}
            </option>
          ))}
        </select>
      );
    }

    // Area selector
    if (selectorType === 'area') {
      const areaSelector = (input.selector as { area: AreaSelector }).area;
      const isMultiple = areaSelector.multiple;

      return (
        <select
          multiple={isMultiple}
          value={isMultiple ? (Array.isArray(value) ? value : []) : ((value as string) || '')}
          onChange={(e) => {
            if (isMultiple) {
              const selected = Array.from(e.target.selectedOptions).map((o) => o.value);
              onChange(selected);
            } else {
              onChange(e.target.value || undefined);
            }
          }}
          className={cn(inputClasses, isMultiple && 'min-h-[120px]')}
        >
          {!isMultiple && <option value="">Select area...</option>}
          {areas.map((area) => (
            <option key={area.area_id} value={area.area_id}>
              {area.name}
            </option>
          ))}
        </select>
      );
    }

    // Number selector
    if (selectorType === 'number') {
      const numberSelector = (input.selector as { number: NumberSelector }).number;
      const isSlider = numberSelector.mode === 'slider';

      if (isSlider) {
        const min = numberSelector.min ?? 0;
        const max = numberSelector.max ?? 100;
        const step = numberSelector.step ?? 1;
        const currentValue = (value as number) ?? min;

        return (
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={currentValue}
              onChange={(e) => onChange(parseFloat(e.target.value))}
              className="flex-1 accent-[var(--color-woow-blue)]"
            />
            <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300 min-w-[60px] text-right">
              <span>{currentValue}</span>
              {numberSelector.unit_of_measurement && (
                <span className="text-gray-400">{numberSelector.unit_of_measurement}</span>
              )}
            </div>
          </div>
        );
      }

      return (
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={numberSelector.min}
            max={numberSelector.max}
            step={numberSelector.step}
            value={(value as number) ?? ''}
            onChange={(e) =>
              onChange(e.target.value ? parseFloat(e.target.value) : undefined)
            }
            className={inputClasses}
          />
          {numberSelector.unit_of_measurement && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {numberSelector.unit_of_measurement}
            </span>
          )}
        </div>
      );
    }

    // Text selector
    if (selectorType === 'text') {
      const textSelector = (input.selector as { text: TextSelector }).text;

      if (textSelector.multiline) {
        return (
          <textarea
            value={(value as string) || ''}
            onChange={(e) => onChange(e.target.value || undefined)}
            rows={4}
            className={inputClasses}
          />
        );
      }

      return (
        <input
          type={textSelector.type || 'text'}
          value={(value as string) || ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          className={inputClasses}
        />
      );
    }

    // Boolean selector
    if (selectorType === 'boolean') {
      const isChecked = Boolean(value);

      return (
        <button
          type="button"
          role="switch"
          aria-checked={isChecked}
          onClick={() => onChange(!isChecked)}
          className={cn(
            'relative inline-flex h-7 w-12 items-center rounded-full',
            'transition-colors duration-200',
            isChecked
              ? 'bg-[var(--color-woow-blue)]'
              : 'bg-gray-300 dark:bg-gray-600'
          )}
        >
          <span
            className={cn(
              'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm',
              'transition-transform duration-200',
              isChecked ? 'translate-x-6' : 'translate-x-1'
            )}
          />
        </button>
      );
    }

    // Select selector
    if (selectorType === 'select') {
      const selectSelector = (input.selector as { select: SelectSelector }).select;
      const options = selectSelector.options;
      const isMultiple = selectSelector.multiple;

      return (
        <select
          multiple={isMultiple}
          value={isMultiple ? (Array.isArray(value) ? value : []) : ((value as string) || '')}
          onChange={(e) => {
            if (isMultiple) {
              const selected = Array.from(e.target.selectedOptions).map((o) => o.value);
              onChange(selected);
            } else {
              onChange(e.target.value || undefined);
            }
          }}
          className={cn(inputClasses, isMultiple && 'min-h-[120px]')}
        >
          {!isMultiple && <option value="">Select...</option>}
          {options.map((opt) => {
            const optValue = typeof opt === 'string' ? opt : opt.value;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            );
          })}
        </select>
      );
    }

    // Time selector
    if (selectorType === 'time') {
      return (
        <input
          type="time"
          value={(value as string) || ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          className={inputClasses}
        />
      );
    }

    // Target selector (entity/device/area multi-picker)
    if (selectorType === 'target') {
      // Simplified - would need a more complex component for proper target selection
      return (
        <select
          value={(value as { entity_id?: string })?.entity_id || ''}
          onChange={(e) =>
            onChange(e.target.value ? { entity_id: e.target.value } : undefined)
          }
          className={inputClasses}
        >
          <option value="">Select target...</option>
          {Object.values(entities)
            .sort((a, b) => {
              const nameA = (a.attributes.friendly_name as string) || a.entity_id;
              const nameB = (b.attributes.friendly_name as string) || b.entity_id;
              return nameA.localeCompare(nameB);
            })
            .map((entity) => (
              <option key={entity.entity_id} value={entity.entity_id}>
                {(entity.attributes.friendly_name as string) || entity.entity_id}
              </option>
            ))}
        </select>
      );
    }

    // Action selector - simplified text area with JSON validation
    if (selectorType === 'action') {
      return (
        <div className="space-y-1">
          <textarea
            value={typeof value === 'string' ? value : JSON.stringify(value || [], null, 2)}
            onChange={(e) => {
              const text = e.target.value;
              if (!text.trim()) {
                setJsonError(null);
                onChange(undefined);
                return;
              }
              try {
                const parsed = JSON.parse(text);
                setJsonError(null);
                onChange(parsed);
              } catch (err) {
                setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
              }
            }}
            rows={4}
            placeholder="Enter action JSON..."
            className={cn(
              inputClasses,
              'font-mono text-sm',
              jsonError && 'border-amber-500/50 focus:ring-amber-500'
            )}
          />
          {jsonError && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Invalid JSON: {jsonError}
            </p>
          )}
        </div>
      );
    }

    // Default: text input
    return (
      <input
        type="text"
        value={(value as string) || ''}
        onChange={(e) => onChange(e.target.value || undefined)}
        className={inputClasses}
      />
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
          {label}
        </label>
        {isRequired && (
          <span className="text-red-500 text-sm">*</span>
        )}
      </div>
      {description && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}
      {renderInput()}
      {hasError && (
        <p className="text-xs text-red-500">
          This field is required
        </p>
      )}
    </div>
  );
}

export default BlueprintInputField;

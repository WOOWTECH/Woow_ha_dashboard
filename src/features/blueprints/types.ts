/**
 * Blueprint TypeScript Types
 *
 * Types for HA Core blueprint system including selectors and inputs.
 */

export type BlueprintDomain = 'automation' | 'script';

// HA Selector Types
export interface EntitySelector {
  domain?: string | string[];
  device_class?: string | string[];
  integration?: string;
  multiple?: boolean;
}

export interface DeviceSelector {
  integration?: string;
  manufacturer?: string;
  model?: string;
  multiple?: boolean;
}

export interface AreaSelector {
  device?: DeviceSelector;
  entity?: EntitySelector;
  multiple?: boolean;
}

export interface NumberSelector {
  min?: number;
  max?: number;
  step?: number;
  unit_of_measurement?: string;
  mode?: 'box' | 'slider';
}

export interface TextSelector {
  multiline?: boolean;
  type?: 'text' | 'password' | 'email' | 'url';
}

export interface SelectSelector {
  options: Array<string | { value: string; label: string }>;
  multiple?: boolean;
  mode?: 'dropdown' | 'list';
}

export type TimeSelector = Record<string, never>;

export type BooleanSelector = Record<string, never>;

export type ActionSelector = Record<string, never>;

export interface TargetSelector {
  entity?: EntitySelector;
  device?: DeviceSelector;
}

export type Selector =
  | { entity: EntitySelector }
  | { device: DeviceSelector }
  | { area: AreaSelector }
  | { number: NumberSelector }
  | { text: TextSelector }
  | { boolean: BooleanSelector | null }
  | { select: SelectSelector }
  | { time: TimeSelector | null }
  | { action: ActionSelector | null }
  | { target: TargetSelector };

// Blueprint Input
export interface BlueprintInput {
  name?: string;
  description?: string;
  default?: unknown;
  selector?: Selector;
}

// Blueprint Input Section (HA 2024.6+)
export interface BlueprintInputSection {
  name?: string;
  description?: string;
  collapsed?: boolean;
  input: Record<string, BlueprintInput>;
}

// Blueprint Metadata
export interface BlueprintMetadata {
  name: string;
  description?: string;
  source_url?: string;
  domain: BlueprintDomain;
  homeassistant?: {
    min_version?: string;
  };
  input?: Record<string, BlueprintInput | BlueprintInputSection>;
}

// Blueprint from HA API
export interface Blueprint {
  path: string;
  metadata: BlueprintMetadata;
}

// Blueprint list response
export interface BlueprintListResponse {
  [path: string]: {
    metadata: BlueprintMetadata;
  } | null;
}

// Create automation/script from blueprint payload
export interface BlueprintCreatePayload {
  alias: string;
  use_blueprint: {
    path: string;
    input: Record<string, unknown>;
  };
}

// Helper to check if input is a section
export function isInputSection(
  input: BlueprintInput | BlueprintInputSection
): input is BlueprintInputSection {
  return 'input' in input && typeof input.input === 'object';
}

// Helper to get selector type
export function getSelectorType(selector?: Selector): string | null {
  if (!selector) return null;
  const keys = Object.keys(selector);
  return keys.length > 0 ? keys[0] : null;
}

// Helper to count inputs
export function countInputs(
  inputs?: Record<string, BlueprintInput | BlueprintInputSection>
): number {
  if (!inputs) return 0;

  let count = 0;
  for (const value of Object.values(inputs)) {
    if (isInputSection(value)) {
      count += Object.keys(value.input).length;
    } else {
      count += 1;
    }
  }
  return count;
}

// Get Material Symbols icon name based on blueprint name
export function getBlueprintIcon(name: string): string {
  const nameLower = name.toLowerCase();
  if (nameLower.includes('motion') || nameLower.includes('occupancy')) return 'motion_sensors';
  if (nameLower.includes('light')) return 'lightbulb';
  if (nameLower.includes('notify') || nameLower.includes('notification')) return 'notifications';
  if (nameLower.includes('schedule') || nameLower.includes('time')) return 'schedule';
  if (nameLower.includes('climate') || nameLower.includes('temperature')) return 'thermostat';
  if (nameLower.includes('door') || nameLower.includes('window')) return 'sensor_door';
  if (nameLower.includes('security') || nameLower.includes('alarm')) return 'security';
  if (nameLower.includes('media') || nameLower.includes('music')) return 'music_note';
  if (nameLower.includes('presence')) return 'person';
  return 'smart_toy';
}

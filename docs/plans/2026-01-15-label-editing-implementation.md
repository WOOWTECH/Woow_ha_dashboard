# Label Editing Feature Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add full label management - create/edit/delete labels and assign them to entities, devices, areas, automations, scripts, and scenes with visual display on cards.

**Architecture:** Shared label components (LabelChip, LabelPicker) integrate into existing settings panels and cards. Label CRUD operations go through registryStore. Settings page provides centralized label management.

**Tech Stack:** React, TypeScript, Zustand, Home Assistant WebSocket API, Tailwind CSS, Lucide icons, Framer Motion

---

## Task 1: Create Label Color Palette Constants

**Files:**
- Create: `src/lib/constants/labelColors.ts`

**Step 1: Create the constants file**

```typescript
// src/lib/constants/labelColors.ts
export interface LabelColor {
  id: string;
  name: string;
  hex: string;
}

export const LABEL_COLORS: LabelColor[] = [
  { id: "red", name: "Red", hex: "#ef4444" },
  { id: "orange", name: "Orange", hex: "#f97316" },
  { id: "amber", name: "Amber", hex: "#f59e0b" },
  { id: "yellow", name: "Yellow", hex: "#eab308" },
  { id: "lime", name: "Lime", hex: "#84cc16" },
  { id: "green", name: "Green", hex: "#22c55e" },
  { id: "teal", name: "Teal", hex: "#14b8a6" },
  { id: "cyan", name: "Cyan", hex: "#06b6d4" },
  { id: "blue", name: "Blue", hex: "#3b82f6" },
  { id: "indigo", name: "Indigo", hex: "#6366f1" },
  { id: "purple", name: "Purple", hex: "#a855f7" },
  { id: "pink", name: "Pink", hex: "#ec4899" },
  { id: "rose", name: "Rose", hex: "#f43f5e" },
  { id: "grey", name: "Grey", hex: "#6b7280" },
];

export const DEFAULT_LABEL_COLOR = LABEL_COLORS[8]; // Blue

export function getLabelColorByHex(hex: string | null): LabelColor {
  if (!hex) return DEFAULT_LABEL_COLOR;
  return LABEL_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase()) || DEFAULT_LABEL_COLOR;
}
```

**Step 2: Verify file created**

Run: `ls -la src/lib/constants/labelColors.ts`
Expected: File exists

**Step 3: Commit**

```bash
git add src/lib/constants/labelColors.ts
git commit -m "feat: add label color palette constants"
```

---

## Task 2: Update Store Types

**Files:**
- Modify: `src/stores/types.ts`

**Step 1: Add labels to AreaRegistryEntry**

Find `AreaRegistryEntry` interface and add `labels: string[];` field:

```typescript
// In AreaRegistryEntry interface, add after aliases:
export interface AreaRegistryEntry {
  area_id: string;
  name: string;
  picture: string | null;
  icon: string | null;
  floor_id: string | null;
  aliases: string[];
  labels: string[];  // ADD THIS
}
```

**Step 2: Add labels to DeviceRegistryEntry**

Find `DeviceRegistryEntry` interface and add `labels: string[];` field:

```typescript
// In DeviceRegistryEntry interface, add after entry_type:
export interface DeviceRegistryEntry {
  id: string;
  name: string;
  name_by_user: string | null;
  area_id: string | null;
  manufacturer: string | null;
  model: string | null;
  sw_version: string | null;
  hw_version: string | null;
  serial_number: string | null;
  via_device_id: string | null;
  config_entries: string[];
  connections: [string, string][];
  identifiers: [string, string][];
  disabled_by: "user" | "integration" | "config_entry" | null;
  entry_type: "service" | null;
  configuration_url: string | null;
  labels: string[];  // ADD THIS
}
```

**Step 3: Add Label CRUD payload types**

Add after `UpdateFloorPayload`:

```typescript
// Label CRUD Payloads
export interface CreateLabelPayload {
  name: string;
  color?: string | null;
  icon?: string | null;
  description?: string | null;
}

export interface UpdateLabelPayload {
  name?: string;
  color?: string | null;
  icon?: string | null;
  description?: string | null;
}
```

**Step 4: Update UpdateAreaPayload**

Add `labels?: string[];` to existing `UpdateAreaPayload`:

```typescript
export interface UpdateAreaPayload {
  name?: string;
  picture?: string | null;
  icon?: string | null;
  floor_id?: string | null;
  aliases?: string[];
  labels?: string[];  // ADD THIS
}
```

**Step 5: Update DeviceUpdatePayload**

Add `labels?: string[];` to existing `DeviceUpdatePayload`:

```typescript
export interface DeviceUpdatePayload {
  name_by_user?: string | null;
  area_id?: string | null;
  disabled_by?: "user" | null;
  labels?: string[];  // ADD THIS
}
```

**Step 6: Update RegistryStore interface**

Add label CRUD actions after `deleteFloor`:

```typescript
// In RegistryStore interface, add after deleteFloor:
  // Label CRUD
  createLabel: (conn: Connection, payload: CreateLabelPayload) => Promise<LabelRegistryEntry>;
  updateLabel: (conn: Connection, labelId: string, payload: UpdateLabelPayload) => Promise<LabelRegistryEntry>;
  deleteLabel: (conn: Connection, labelId: string) => Promise<void>;
  upsertLabel: (label: LabelRegistryEntry) => void;
  removeLabel: (labelId: string) => void;
```

**Step 7: Verify TypeScript compiles**

Run: `npx tsc --noEmit 2>&1 | head -20`
Expected: Errors about missing implementations in registryStore (expected, will fix in Task 3)

**Step 8: Commit**

```bash
git add src/stores/types.ts
git commit -m "feat: add label types and update registry types for labels"
```

---

## Task 3: Update Registry Store with Label CRUD

**Files:**
- Modify: `src/stores/registryStore.ts`

**Step 1: Add upsertLabel action**

Add after `removeFloor` implementation:

```typescript
  upsertLabel: (label: LabelRegistryEntry) => {
    set((state) => {
      const labels = state.labels.filter((l) => l.label_id !== label.label_id);
      labels.push(label);
      return { labels };
    });
    get().debouncedRebuildMaps();
  },

  removeLabel: (labelId: string) => {
    set((state) => ({
      labels: state.labels.filter((l) => l.label_id !== labelId),
    }));
    get().debouncedRebuildMaps();
  },
```

**Step 2: Add createLabel action**

Add after `deleteFloor` implementation:

```typescript
  // Label CRUD operations
  createLabel: async (conn: Connection, payload: CreateLabelPayload) => {
    const result = await conn.sendMessagePromise<LabelRegistryEntry>({
      type: "config/label_registry/create",
      ...payload,
    });
    get().upsertLabel(result);
    return result;
  },

  updateLabel: async (conn: Connection, labelId: string, payload: UpdateLabelPayload) => {
    const state = get();
    const previous = state.labelById.get(labelId);

    if (!previous) {
      throw new Error(`Label ${labelId} not found`);
    }

    // Optimistic update
    state.upsertLabel({ ...previous, ...payload } as LabelRegistryEntry);

    try {
      const result = await conn.sendMessagePromise<LabelRegistryEntry>({
        type: "config/label_registry/update",
        label_id: labelId,
        ...payload,
      });
      state.upsertLabel(result);
      return result;
    } catch (error) {
      // Rollback on failure
      state.upsertLabel(previous);
      throw error;
    }
  },

  deleteLabel: async (conn: Connection, labelId: string) => {
    const state = get();
    const previous = state.labelById.get(labelId);

    if (!previous) {
      throw new Error(`Label ${labelId} not found`);
    }

    // Optimistic delete
    state.removeLabel(labelId);

    try {
      await conn.sendMessagePromise({
        type: "config/label_registry/delete",
        label_id: labelId,
      });
    } catch (error) {
      // Rollback on failure
      state.upsertLabel(previous);
      throw error;
    }
  },
```

**Step 3: Update imports in types.ts**

Make sure the new types are imported in registryStore.ts. Add to existing import:

```typescript
import type {
  // ... existing imports
  CreateLabelPayload,
  UpdateLabelPayload,
} from "./types";
```

**Step 4: Add label usage selector**

Add after `useUnassignedAreas` at the end of file:

```typescript
// Get label usage counts for settings page
export const useLabelUsageCounts = () => {
  return useRegistryStore((state) => {
    const counts = new Map<string, { entities: number; devices: number; areas: number; total: number }>();

    state.labels.forEach((label) => {
      counts.set(label.label_id, { entities: 0, devices: 0, areas: 0, total: 0 });
    });

    state.entities.forEach((e) => {
      e.labels?.forEach((labelId) => {
        const c = counts.get(labelId);
        if (c) {
          c.entities++;
          c.total++;
        }
      });
    });

    state.devices.forEach((d) => {
      (d as any).labels?.forEach((labelId: string) => {
        const c = counts.get(labelId);
        if (c) {
          c.devices++;
          c.total++;
        }
      });
    });

    state.areas.forEach((a) => {
      (a as any).labels?.forEach((labelId: string) => {
        const c = counts.get(labelId);
        if (c) {
          c.areas++;
          c.total++;
        }
      });
    });

    return counts;
  });
};

// Get labels by IDs
export const useLabelsById = (labelIds: string[]) => {
  return useRegistryStore((state) =>
    labelIds
      .map((id) => state.labelById.get(id))
      .filter((l): l is LabelRegistryEntry => l !== undefined)
  );
};
```

**Step 5: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 6: Commit**

```bash
git add src/stores/registryStore.ts
git commit -m "feat: add label CRUD operations to registry store"
```

---

## Task 4: Create LabelChip Component

**Files:**
- Create: `src/components/labels/LabelChip.tsx`
- Create: `src/components/labels/index.ts`

**Step 1: Create LabelChip component**

```typescript
// src/components/labels/LabelChip.tsx
"use client";

import React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { LabelRegistryEntry } from "@/stores/types";
import { getLabelColorByHex } from "@/lib/constants/labelColors";

interface LabelChipProps {
  label: LabelRegistryEntry;
  size?: "sm" | "md";
  onRemove?: () => void;
  className?: string;
}

export function LabelChip({ label, size = "sm", onRemove, className }: LabelChipProps) {
  const color = getLabelColorByHex(label.color);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm",
        className
      )}
      style={{
        backgroundColor: `${color.hex}20`,
        color: color.hex,
      }}
    >
      <span
        className={cn(
          "rounded-full",
          size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"
        )}
        style={{ backgroundColor: color.hex }}
      />
      <span className="truncate max-w-[100px]">{label.name}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 rounded-full hover:bg-black/10 p-0.5"
        >
          <X className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} />
        </button>
      )}
    </span>
  );
}
```

**Step 2: Create index.ts**

```typescript
// src/components/labels/index.ts
export { LabelChip } from "./LabelChip";
```

**Step 3: Verify files created**

Run: `ls -la src/components/labels/`
Expected: LabelChip.tsx, index.ts

**Step 4: Commit**

```bash
git add src/components/labels/
git commit -m "feat: add LabelChip component"
```

---

## Task 5: Create LabelColorPalette Component

**Files:**
- Create: `src/components/labels/LabelColorPalette.tsx`
- Modify: `src/components/labels/index.ts`

**Step 1: Create LabelColorPalette component**

```typescript
// src/components/labels/LabelColorPalette.tsx
"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { LABEL_COLORS, type LabelColor } from "@/lib/constants/labelColors";

interface LabelColorPaletteProps {
  value: string | null;
  onChange: (color: LabelColor) => void;
}

export function LabelColorPalette({ value, onChange }: LabelColorPaletteProps) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {LABEL_COLORS.map((color) => {
        const isSelected = value?.toLowerCase() === color.hex.toLowerCase();
        return (
          <button
            key={color.id}
            type="button"
            onClick={() => onChange(color)}
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center transition-all",
              "hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2",
              isSelected && "ring-2 ring-offset-2"
            )}
            style={{
              backgroundColor: color.hex,
              ["--tw-ring-color" as string]: color.hex,
            }}
            title={color.name}
          >
            {isSelected && <Check className="w-4 h-4 text-white" />}
          </button>
        );
      })}
    </div>
  );
}
```

**Step 2: Update index.ts**

```typescript
// src/components/labels/index.ts
export { LabelChip } from "./LabelChip";
export { LabelColorPalette } from "./LabelColorPalette";
```

**Step 3: Commit**

```bash
git add src/components/labels/
git commit -m "feat: add LabelColorPalette component"
```

---

## Task 6: Create LabelPicker Component

**Files:**
- Create: `src/components/labels/LabelPicker.tsx`
- Modify: `src/components/labels/index.ts`

**Step 1: Create LabelPicker component**

```typescript
// src/components/labels/LabelPicker.tsx
"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Plus, Search, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useRegistryStore, useLabelsById } from "@/stores/registryStore";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import type { LabelRegistryEntry } from "@/stores/types";
import { LabelChip } from "./LabelChip";
import { LabelColorPalette } from "./LabelColorPalette";
import { DEFAULT_LABEL_COLOR, type LabelColor } from "@/lib/constants/labelColors";

interface LabelPickerProps {
  labelIds: string[];
  onChange: (labelIds: string[]) => void;
  className?: string;
}

export function LabelPicker({ labelIds, onChange, className }: LabelPickerProps) {
  const { connection } = useHomeAssistant();
  const allLabels = useRegistryStore((s) => s.labels);
  const createLabel = useRegistryStore((s) => s.createLabel);
  const assignedLabels = useLabelsById(labelIds);

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [newLabelColor, setNewLabelColor] = useState<LabelColor>(DEFAULT_LABEL_COLOR);

  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close popover on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowCreateForm(false);
        setSearch("");
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Focus input when popover opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Filter labels by search
  const filteredLabels = useMemo(() => {
    if (!search) return allLabels;
    const searchLower = search.toLowerCase();
    return allLabels.filter((l) => l.name.toLowerCase().includes(searchLower));
  }, [allLabels, search]);

  // Check if search matches any label
  const exactMatch = allLabels.some(
    (l) => l.name.toLowerCase() === search.toLowerCase()
  );

  const handleToggleLabel = (labelId: string) => {
    if (labelIds.includes(labelId)) {
      onChange(labelIds.filter((id) => id !== labelId));
    } else {
      onChange([...labelIds, labelId]);
    }
  };

  const handleRemoveLabel = (labelId: string) => {
    onChange(labelIds.filter((id) => id !== labelId));
  };

  const handleCreateLabel = async () => {
    if (!connection || !newLabelName.trim()) return;

    setIsCreating(true);
    try {
      const newLabel = await createLabel(connection, {
        name: newLabelName.trim(),
        color: newLabelColor.hex,
      });
      // Auto-assign the new label
      onChange([...labelIds, newLabel.label_id]);
      setShowCreateForm(false);
      setNewLabelName("");
      setNewLabelColor(DEFAULT_LABEL_COLOR);
      setSearch("");
    } catch (error) {
      console.error("Failed to create label:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleStartCreate = () => {
    setNewLabelName(search);
    setShowCreateForm(true);
  };

  return (
    <div className={cn("relative", className)} ref={popoverRef}>
      {/* Assigned Labels + Add Button */}
      <div className="flex flex-wrap items-center gap-1.5">
        {assignedLabels.map((label) => (
          <LabelChip
            key={label.label_id}
            label={label}
            size="sm"
            onRemove={() => handleRemoveLabel(label.label_id)}
          />
        ))}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex items-center justify-center w-6 h-6 rounded-full",
            "bg-bg-secondary border border-border text-text-secondary",
            "hover:bg-bg-primary hover:text-text-primary hover:border-accent transition-colors"
          )}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Popover */}
      {isOpen && (
        <div
          className="absolute left-0 top-full mt-2 z-50 w-64 rounded-lg border border-border
                     bg-bg-card shadow-lg overflow-hidden"
        >
          {showCreateForm ? (
            // Create Form
            <div className="p-3 space-y-3">
              <p className="text-sm font-medium text-text-primary">Create Label</p>
              <input
                type="text"
                value={newLabelName}
                onChange={(e) => setNewLabelName(e.target.value)}
                placeholder="Label name"
                className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border
                           text-text-primary placeholder:text-text-secondary text-sm
                           focus:outline-none focus:ring-2 focus:ring-accent"
                autoFocus
              />
              <div>
                <p className="text-xs text-text-secondary mb-2">Color</p>
                <LabelColorPalette
                  value={newLabelColor.hex}
                  onChange={setNewLabelColor}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-bg-secondary text-text-primary
                             text-sm hover:bg-bg-primary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateLabel}
                  disabled={!newLabelName.trim() || isCreating}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg
                             bg-accent text-white text-sm hover:bg-accent/80 transition-colors
                             disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Create"
                  )}
                </button>
              </div>
            </div>
          ) : (
            // Label List
            <>
              {/* Search */}
              <div className="p-2 border-b border-border">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search labels..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-bg-secondary border border-border
                               text-text-primary placeholder:text-text-secondary text-sm
                               focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>

              {/* Labels List */}
              <div className="max-h-48 overflow-y-auto">
                {filteredLabels.length === 0 && !search && (
                  <p className="p-3 text-sm text-text-secondary text-center">
                    No labels yet
                  </p>
                )}
                {filteredLabels.map((label) => {
                  const isSelected = labelIds.includes(label.label_id);
                  return (
                    <button
                      key={label.label_id}
                      type="button"
                      onClick={() => handleToggleLabel(label.label_id)}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-bg-secondary
                                 transition-colors text-left"
                    >
                      <div
                        className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center",
                          isSelected
                            ? "bg-accent border-accent"
                            : "border-border"
                        )}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <LabelChip label={label} size="sm" />
                    </button>
                  );
                })}
              </div>

              {/* Create Option */}
              {search && !exactMatch && (
                <div className="border-t border-border">
                  <button
                    type="button"
                    onClick={handleStartCreate}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-bg-secondary
                               transition-colors text-left text-sm text-accent"
                  >
                    <Plus className="w-4 h-4" />
                    Create &quot;{search}&quot;
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
```

**Step 2: Update index.ts**

```typescript
// src/components/labels/index.ts
export { LabelChip } from "./LabelChip";
export { LabelColorPalette } from "./LabelColorPalette";
export { LabelPicker } from "./LabelPicker";
```

**Step 3: Commit**

```bash
git add src/components/labels/
git commit -m "feat: add LabelPicker component with search and inline creation"
```

---

## Task 7: Create Labels Settings Page

**Files:**
- Create: `src/features/settings/labels/LabelCard.tsx`
- Create: `src/features/settings/labels/LabelModal.tsx`
- Create: `src/features/settings/labels/LabelsSettings.tsx`
- Create: `src/features/settings/labels/index.ts`

**Step 1: Create LabelCard component**

```typescript
// src/features/settings/labels/LabelCard.tsx
"use client";

import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { LabelRegistryEntry } from "@/stores/types";
import { LabelChip } from "@/components/labels";

interface LabelCardProps {
  label: LabelRegistryEntry;
  usage: { entities: number; devices: number; areas: number; total: number };
  onEdit: () => void;
  onDelete: () => void;
}

export function LabelCard({ label, usage, onEdit, onDelete }: LabelCardProps) {
  const usageTypes: string[] = [];
  if (usage.entities > 0) usageTypes.push("entities");
  if (usage.devices > 0) usageTypes.push("devices");
  if (usage.areas > 0) usageTypes.push("areas");

  const usageSummary =
    usageTypes.length > 0
      ? `Used by ${usageTypes.join(", ")}`
      : "Not assigned to anything";

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-bg-card">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <LabelChip label={label} size="md" />
          <span className="text-sm text-text-secondary">
            {usage.total} {usage.total === 1 ? "item" : "items"}
          </span>
        </div>
        <p className="text-xs text-text-secondary">{usageSummary}</p>
        {label.description && (
          <p className="text-xs text-text-secondary mt-1 truncate">
            {label.description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1 ml-4">
        <button
          onClick={onEdit}
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary
                     hover:bg-bg-secondary transition-colors"
          title="Edit label"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          className="p-2 rounded-lg text-text-secondary hover:text-red-500
                     hover:bg-red-500/10 transition-colors"
          title="Delete label"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
```

**Step 2: Create LabelModal component**

```typescript
// src/features/settings/labels/LabelModal.tsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Loader2, Tag, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import type { LabelRegistryEntry } from "@/stores/types";
import { LabelColorPalette } from "@/components/labels";
import { DEFAULT_LABEL_COLOR, getLabelColorByHex, type LabelColor } from "@/lib/constants/labelColors";

interface FormData {
  name: string;
  color: LabelColor;
  icon: string;
  description: string;
}

interface LabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  label?: LabelRegistryEntry;
}

export function LabelModal({ isOpen, onClose, label }: LabelModalProps) {
  const { connection } = useHomeAssistant();
  const labels = useRegistryStore((s) => s.labels);
  const createLabel = useRegistryStore((s) => s.createLabel);
  const updateLabel = useRegistryStore((s) => s.updateLabel);

  const isEditing = !!label;

  const [formData, setFormData] = useState<FormData>({
    name: "",
    color: DEFAULT_LABEL_COLOR,
    icon: "",
    description: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset form when modal opens/label changes
  useEffect(() => {
    if (isOpen) {
      if (label) {
        setFormData({
          name: label.name,
          color: getLabelColorByHex(label.color),
          icon: label.icon || "",
          description: label.description || "",
        });
      } else {
        setFormData({
          name: "",
          color: DEFAULT_LABEL_COLOR,
          icon: "",
          description: "",
        });
      }
      setError(null);
    }
  }, [isOpen, label]);

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const validate = useCallback((): boolean => {
    if (!formData.name.trim()) {
      setError("Name is required");
      return false;
    }

    // Check for duplicates (excluding current label if editing)
    const isDuplicate = labels.some(
      (l) =>
        l.name.toLowerCase() === formData.name.trim().toLowerCase() &&
        l.label_id !== label?.label_id
    );
    if (isDuplicate) {
      setError("A label with this name already exists");
      return false;
    }

    return true;
  }, [formData.name, labels, label?.label_id]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validate() || !connection) return;

      setSubmitting(true);
      setError(null);

      try {
        const payload = {
          name: formData.name.trim(),
          color: formData.color.hex,
          icon: formData.icon.trim() || null,
          description: formData.description.trim() || null,
        };

        if (isEditing && label) {
          await updateLabel(connection, label.label_id, payload);
        } else {
          await createLabel(connection, payload);
        }

        onClose();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to save label";
        setError(message);
      } finally {
        setSubmitting(false);
      }
    },
    [connection, formData, validate, isEditing, label, createLabel, updateLabel, onClose]
  );

  const handleClose = useCallback(() => {
    if (!submitting) {
      onClose();
    }
  }, [submitting, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-50" onClick={handleClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-bg-card rounded-xl border border-border shadow-xl w-full max-w-md pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-semibold text-text-primary">
                {isEditing ? "Edit Label" : "Add Label"}
              </h2>
            </div>
            <button
              onClick={handleClose}
              disabled={submitting}
              className="p-1 rounded-lg text-text-secondary hover:text-text-primary
                         hover:bg-bg-secondary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="p-4 space-y-4">
              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-500">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Enter label name"
                  autoFocus
                  className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border
                             text-text-primary placeholder:text-text-secondary
                             focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm text-text-secondary mb-2">Color</label>
                <LabelColorPalette
                  value={formData.color.hex}
                  onChange={(color) => updateField("color", color)}
                />
              </div>

              {/* Icon */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Icon (optional)
                </label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) => updateField("icon", e.target.value)}
                  placeholder="mdi:tag"
                  className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border
                             text-text-primary placeholder:text-text-secondary
                             focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <p className="text-xs text-text-secondary mt-1">
                  Material Design icon name (e.g., mdi:home, mdi:lightbulb)
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="What is this label used for?"
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border
                             text-text-primary placeholder:text-text-secondary resize-none
                             focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 p-4 border-t border-border">
              <button
                type="button"
                onClick={handleClose}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 rounded-lg bg-bg-secondary text-text-primary
                           hover:bg-bg-primary transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
                           bg-accent text-white hover:bg-accent/80 transition-colors font-medium
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                {isEditing ? "Save Changes" : "Add Label"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
```

**Step 3: Create LabelsSettings component**

```typescript
// src/features/settings/labels/LabelsSettings.tsx
"use client";

import React, { useState, useMemo } from "react";
import { Plus, Tag, Search, AlertCircle, Loader2 } from "lucide-react";
import { useRegistryStore, useLabelUsageCounts } from "@/stores/registryStore";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { LabelCard } from "./LabelCard";
import { LabelModal } from "./LabelModal";
import type { LabelRegistryEntry } from "@/stores/types";

export function LabelsSettings() {
  const { connection } = useHomeAssistant();
  const labels = useRegistryStore((s) => s.labels);
  const deleteLabel = useRegistryStore((s) => s.deleteLabel);
  const usageCounts = useLabelUsageCounts();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLabel, setEditingLabel] = useState<LabelRegistryEntry | undefined>();
  const [deleteConfirm, setDeleteConfirm] = useState<LabelRegistryEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Sort labels alphabetically and filter by search
  const filteredLabels = useMemo(() => {
    let result = [...labels].sort((a, b) => a.name.localeCompare(b.name));

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter((l) => l.name.toLowerCase().includes(searchLower));
    }

    return result;
  }, [labels, search]);

  const handleEdit = (label: LabelRegistryEntry) => {
    setEditingLabel(label);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingLabel(undefined);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm || !connection) return;

    setDeleting(true);
    try {
      await deleteLabel(connection, deleteConfirm.label_id);
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Failed to delete label:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-text-primary">Labels</h2>
          <span className="text-sm text-text-secondary">({labels.length})</span>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white
                     hover:bg-accent/80 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Label
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search labels..."
          className="w-full pl-10 pr-4 py-2 rounded-lg bg-bg-secondary border border-border
                     text-text-primary placeholder:text-text-secondary
                     focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {/* Labels List */}
      <div className="space-y-2">
        {filteredLabels.length === 0 ? (
          <div className="text-center py-12 text-text-secondary">
            <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>
              {labels.length === 0
                ? "No labels yet. Create your first label to get started."
                : "No labels match your search."}
            </p>
          </div>
        ) : (
          filteredLabels.map((label) => (
            <LabelCard
              key={label.label_id}
              label={label}
              usage={usageCounts.get(label.label_id) || { entities: 0, devices: 0, areas: 0, total: 0 }}
              onEdit={() => handleEdit(label)}
              onDelete={() => setDeleteConfirm(label)}
            />
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <LabelModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingLabel(undefined);
        }}
        label={editingLabel}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setDeleteConfirm(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div
              className="bg-bg-card rounded-xl border border-border shadow-xl w-full max-w-sm pointer-events-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4 text-red-500">
                <AlertCircle className="w-6 h-6" />
                <h3 className="text-lg font-semibold">Delete Label</h3>
              </div>
              <p className="text-text-primary mb-2">
                Are you sure you want to delete &quot;{deleteConfirm.name}&quot;?
              </p>
              {(usageCounts.get(deleteConfirm.label_id)?.total || 0) > 0 && (
                <p className="text-sm text-text-secondary mb-4">
                  This will remove it from{" "}
                  {usageCounts.get(deleteConfirm.label_id)?.total} items.
                </p>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  disabled={deleting}
                  className="flex-1 px-4 py-2 rounded-lg bg-bg-secondary text-text-primary
                             hover:bg-bg-primary transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                             bg-red-500 text-white hover:bg-red-600 transition-colors font-medium
                             disabled:opacity-50"
                >
                  {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Delete
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
```

**Step 4: Create index.ts**

```typescript
// src/features/settings/labels/index.ts
export { LabelsSettings } from "./LabelsSettings";
export { LabelCard } from "./LabelCard";
export { LabelModal } from "./LabelModal";
```

**Step 5: Commit**

```bash
git add src/features/settings/labels/
git commit -m "feat: add Labels settings page with CRUD operations"
```

---

## Task 8: Add Labels Nav to Settings

**Files:**
- Modify: `src/features/settings/SettingsView.tsx`

**Step 1: Add Tag import**

Add `Tag` to the lucide-react imports at the top of the file.

**Step 2: Add "labels" to SettingsTab type**

Change the type definition:

```typescript
type SettingsTab = "profile" | "site" | "users" | "ha-config" | "labels";
```

**Step 3: Add Labels nav item**

In the `<nav>` section, add after the "Home Assistant" nav item:

```typescript
          <SettingsNavItem
            icon={<Tag className="w-4 h-4" />}
            label="Labels"
            active={activeTab === "labels"}
            onClick={() => setActiveTab("labels")}
          />
```

**Step 4: Import LabelsSettings**

Add at the top with other imports:

```typescript
import { LabelsSettings } from "./labels";
```

**Step 5: Add Labels tab content**

In the content section, add after `{activeTab === "ha-config" && <HAConfigSettings />}`:

```typescript
        {activeTab === "labels" && <LabelsSettings />}
```

**Step 6: Verify app builds**

Run: `npm run build 2>&1 | tail -20`
Expected: Build succeeds

**Step 7: Commit**

```bash
git add src/features/settings/SettingsView.tsx
git commit -m "feat: add Labels tab to Settings navigation"
```

---

## Task 9: Add LabelPicker to EntitySettings

**Files:**
- Modify: `src/components/entities/EntityMoreInfo/EntitySettings.tsx`

**Step 1: Add LabelPicker import**

Add at top of file:

```typescript
import { LabelPicker } from "@/components/labels";
import { Tag } from "lucide-react";
```

**Step 2: Add label state and handler**

Inside the component, after existing state declarations, add:

```typescript
  const handleLabelsChange = async (newLabelIds: string[]) => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateEntity(connection, entityId, {
        labels: newLabelIds,
      });
    } catch (error) {
      console.error("Failed to update entity labels:", error);
    } finally {
      setIsUpdating(false);
    }
  };
```

**Step 3: Add Labels section to expanded content**

Inside the `{expanded && (...)}` block, after the Area section and before the Device Link section, add:

```typescript
          {/* Labels */}
          <div className="space-y-1">
            <label className="text-xs text-text-secondary flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Labels
            </label>
            <LabelPicker
              labelIds={registryEntry.labels || []}
              onChange={handleLabelsChange}
            />
          </div>
```

**Step 4: Commit**

```bash
git add src/components/entities/EntityMoreInfo/EntitySettings.tsx
git commit -m "feat: add LabelPicker to EntitySettings"
```

---

## Task 10: Add LabelPicker to DeviceSettings

**Files:**
- Modify: `src/components/devices/DeviceMoreInfo/DeviceSettings.tsx`

**Step 1: Add imports**

Add at top of file:

```typescript
import { LabelPicker } from "@/components/labels";
import { Tag } from "lucide-react";
```

**Step 2: Add label handler**

Inside the component, after `handleAreaChange`, add:

```typescript
  const handleLabelsChange = async (newLabelIds: string[]) => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateDevice(connection, device.id, {
        labels: newLabelIds,
      });
    } catch (error) {
      console.error("Failed to update device labels:", error);
    } finally {
      setIsUpdating(false);
    }
  };
```

**Step 3: Add Labels section**

Inside the `{expanded && (...)}` block, after the Area section and before the Enable/Disable Toggle section, add:

```typescript
          {/* Labels */}
          <div className="space-y-1">
            <label className="text-xs text-text-secondary flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Labels
            </label>
            <LabelPicker
              labelIds={(device as any).labels || []}
              onChange={handleLabelsChange}
            />
          </div>
```

**Step 4: Commit**

```bash
git add src/components/devices/DeviceMoreInfo/DeviceSettings.tsx
git commit -m "feat: add LabelPicker to DeviceSettings"
```

---

## Task 11: Add LabelPicker to AreaModal

**Files:**
- Modify: `src/features/areas/components/AreaModal.tsx`

**Step 1: Add imports**

Add at top:

```typescript
import { LabelPicker } from "@/components/labels";
import { Tag } from "lucide-react";
```

**Step 2: Update FormData interface**

Add `labels` field to the interface:

```typescript
interface FormData {
  name: string;
  floorId: string | null;
  icon: string | null;
  aliases: string;
  labels: string[];  // ADD THIS
}
```

**Step 3: Update getInitialFormData**

Add labels to the initial data:

```typescript
const getInitialFormData = (area?: AreaRegistryEntry): FormData => ({
  name: area?.name || "",
  floorId: area?.floor_id || null,
  icon: area?.icon || null,
  aliases: area?.aliases?.join(", ") || "",
  labels: (area as any)?.labels || [],  // ADD THIS
});
```

**Step 4: Update handleSubmit payload**

In the `handleSubmit` function, add labels to the payload:

```typescript
        const payload = {
          name: formData.name.trim(),
          floor_id: formData.floorId,
          icon: formData.icon,
          aliases,
          labels: formData.labels,  // ADD THIS
        };
```

**Step 5: Add Labels section to form**

After the Aliases section and before the closing `</div>` of the form content, add:

```typescript
              {/* Labels */}
              <div>
                <label className="block text-sm text-text-secondary mb-1 flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  Labels
                </label>
                <LabelPicker
                  labelIds={formData.labels}
                  onChange={(newLabels) => updateField("labels", newLabels)}
                />
              </div>
```

**Step 6: Commit**

```bash
git add src/features/areas/components/AreaModal.tsx
git commit -m "feat: add LabelPicker to AreaModal"
```

---

## Task 12: Add Labels Display to Entity Cards

**Files:**
- Modify: `src/features/lights/components/LightCard.tsx`
- Modify: `src/features/climate/components/ClimateCard.tsx`
- Modify: `src/features/media-player/components/MediaPlayerCard.tsx`
- Modify: `src/features/switches/components/SwitchCard.tsx`
- Modify: `src/features/sensors/components/SensorCard.tsx`
- Modify: `src/features/binary-sensors/components/BinarySensorCard.tsx`

**Step 1: Create a shared EntityLabels component**

Create `src/components/entities/EntityLabels.tsx`:

```typescript
// src/components/entities/EntityLabels.tsx
"use client";

import React from "react";
import { useRegistryStore, useLabelsById } from "@/stores/registryStore";
import { LabelChip } from "@/components/labels";

interface EntityLabelsProps {
  entityId: string;
  className?: string;
}

export function EntityLabels({ entityId, className }: EntityLabelsProps) {
  const entityRegistry = useRegistryStore((s) => s.entityById.get(entityId));
  const labels = useLabelsById(entityRegistry?.labels || []);

  if (labels.length === 0) return null;

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-1">
        {labels.slice(0, 3).map((label) => (
          <LabelChip key={label.label_id} label={label} size="sm" />
        ))}
        {labels.length > 3 && (
          <span className="text-xs text-text-secondary px-1">
            +{labels.length - 3}
          </span>
        )}
      </div>
    </div>
  );
}
```

**Step 2: Export from entities index**

Add to `src/components/entities/index.ts`:

```typescript
export { EntityLabels } from "./EntityLabels";
```

**Step 3: Add to SensorCard**

In `src/features/sensors/components/SensorCard.tsx`, add import:

```typescript
import { EntityLabels } from "@/components/entities";
```

Add after `<CardSubtitle>`:

```typescript
      <EntityLabels entityId={entity.entity_id} className="px-4 mt-1" />
```

**Step 4: Repeat for other cards**

Apply the same pattern to:
- `LightCard.tsx` - add after the title/subtitle area
- `ClimateCard.tsx` - add after the title/subtitle area
- `MediaPlayerCard.tsx` - add after the title/subtitle area
- `SwitchCard.tsx` - add after the title/subtitle area
- `BinarySensorCard.tsx` - add after the title/subtitle area

**Step 5: Commit**

```bash
git add src/components/entities/EntityLabels.tsx src/components/entities/index.ts
git add src/features/lights/components/LightCard.tsx
git add src/features/climate/components/ClimateCard.tsx
git add src/features/media-player/components/MediaPlayerCard.tsx
git add src/features/switches/components/SwitchCard.tsx
git add src/features/sensors/components/SensorCard.tsx
git add src/features/binary-sensors/components/BinarySensorCard.tsx
git commit -m "feat: add label chips display to entity cards"
```

---

## Task 13: Add Labels Display to DeviceCard

**Files:**
- Modify: `src/features/devices/DevicesView.tsx`

**Step 1: Add imports**

Add at top:

```typescript
import { useLabelsById } from "@/stores/registryStore";
import { LabelChip } from "@/components/labels";
```

**Step 2: Update DeviceCard component**

Inside the `DeviceCard` component, add after existing hooks:

```typescript
  const labels = useLabelsById((device as any).labels || []);
```

**Step 3: Add labels display**

In the return JSX, after the manufacturer line and before the closing `</div>` of the content area, add:

```typescript
          {labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {labels.slice(0, 3).map((label) => (
                <LabelChip key={label.label_id} label={label} size="sm" />
              ))}
              {labels.length > 3 && (
                <span className="text-xs text-text-secondary">+{labels.length - 3}</span>
              )}
            </div>
          )}
```

**Step 4: Commit**

```bash
git add src/features/devices/DevicesView.tsx
git commit -m "feat: add label chips display to DeviceCard"
```

---

## Task 14: Add Labels Display to ActivatableCard

**Files:**
- Modify: `src/features/activatables/ActivatablesView.tsx`

**Step 1: Add imports**

Add at top:

```typescript
import { useRegistryStore, useLabelsById } from "@/stores/registryStore";
import { LabelChip } from "@/components/labels";
```

**Step 2: Update ActivatableCard component**

Inside `ActivatableCard`, add after existing code:

```typescript
  const entityRegistry = useRegistryStore((s) => s.entityById.get(entity.entity_id));
  const labels = useLabelsById(entityRegistry?.labels || []);
```

**Step 3: Add labels display**

In the return JSX, after the enabled/disabled badge section and before `formattedLastTriggered`, add:

```typescript
        {labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {labels.slice(0, 3).map((label) => (
              <LabelChip key={label.label_id} label={label} size="sm" />
            ))}
            {labels.length > 3 && (
              <span className="text-xs text-text-secondary">+{labels.length - 3}</span>
            )}
          </div>
        )}
```

**Step 4: Commit**

```bash
git add src/features/activatables/ActivatablesView.tsx
git commit -m "feat: add label chips display to ActivatableCard"
```

---

## Task 15: Add Labels Display to AreasView

**Files:**
- Modify: `src/features/areas/AreasView.tsx`

**Step 1: Add imports**

Add at top:

```typescript
import { useLabelsById } from "@/stores/registryStore";
import { LabelChip } from "@/components/labels";
```

**Step 2: Find and update area card rendering**

Locate where area cards are rendered and add labels display. This will depend on the existing structure, but add after area name:

```typescript
// Inside the area card component/render
const labels = useLabelsById((area as any).labels || []);

// In the JSX, add after area name:
{labels.length > 0 && (
  <div className="flex flex-wrap gap-1 mt-1">
    {labels.slice(0, 3).map((label) => (
      <LabelChip key={label.label_id} label={label} size="sm" />
    ))}
    {labels.length > 3 && (
      <span className="text-xs text-text-secondary">+{labels.length - 3}</span>
    )}
  </div>
)}
```

**Step 3: Commit**

```bash
git add src/features/areas/AreasView.tsx
git commit -m "feat: add label chips display to area cards"
```

---

## Task 16: Final Verification and Testing

**Step 1: Run TypeScript check**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 2: Run build**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Start dev server and test**

Run: `npm run dev`

Manual testing checklist:
- [ ] Navigate to Settings > Labels
- [ ] Create a new label with name and color
- [ ] Edit an existing label
- [ ] Delete a label
- [ ] Open an entity detail modal, add/remove labels
- [ ] Open a device detail modal, add/remove labels
- [ ] Edit an area, add/remove labels
- [ ] Verify labels appear on entity cards
- [ ] Verify labels appear on device cards
- [ ] Verify labels appear on area cards
- [ ] Verify labels appear on automation/script/scene cards
- [ ] Verify inline label creation works from picker

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete label editing feature implementation"
```

---

## Summary

This plan implements:
1. **Label color palette** - 14 preset colors
2. **Store updates** - Types and CRUD operations for labels
3. **LabelChip** - Display component for labels
4. **LabelColorPalette** - Color picker grid
5. **LabelPicker** - Popover for assigning labels with inline creation
6. **Labels Settings page** - CRUD management with usage counts
7. **Integration** - EntitySettings, DeviceSettings, AreaModal
8. **Card displays** - Labels visible on all card types

Total files created: ~12
Total files modified: ~15

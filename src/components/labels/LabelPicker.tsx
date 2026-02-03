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
            "border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-text-secondary",
            "hover:bg-bg-primary hover:text-text-primary hover:border-accent transition-colors"
          )}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Popover */}
      {isOpen && (
        <div
          className="absolute left-0 top-full mt-2 z-50 w-64 rounded-[20px] border border-transparent
                     bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] overflow-hidden"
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
                className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary placeholder:text-text-secondary text-sm
                           focus:outline-none focus:ring-1 focus:ring-accent/50"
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
              <div className="p-2 bg-black/[0.02] dark:bg-white/[0.02]">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search labels..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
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
                <div className="bg-black/[0.02] dark:bg-white/[0.02]">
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

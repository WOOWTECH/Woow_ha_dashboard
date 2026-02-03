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
    <div className="flex items-center justify-between p-4 rounded-[20px] border border-transparent bg-white/70 dark:bg-slate-900/60 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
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

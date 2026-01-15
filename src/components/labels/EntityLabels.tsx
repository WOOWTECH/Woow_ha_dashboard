"use client";

import React from "react";
import { useRegistryStore } from "@/stores/registryStore";
import { LabelChip } from "./LabelChip";
import { cn } from "@/lib/utils/cn";

interface EntityLabelsProps {
  labelIds: string[];
  className?: string;
  maxDisplay?: number;
}

export function EntityLabels({ labelIds, className, maxDisplay = 3 }: EntityLabelsProps) {
  const labels = useRegistryStore((state) => state.labels);

  if (!labelIds || labelIds.length === 0) {
    return null;
  }

  const assignedLabels = labelIds
    .map((id) => labels.find((l) => l.label_id === id))
    .filter(Boolean);

  if (assignedLabels.length === 0) {
    return null;
  }

  const displayLabels = assignedLabels.slice(0, maxDisplay);
  const remainingCount = assignedLabels.length - maxDisplay;

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {displayLabels.map((label) => (
        <LabelChip key={label!.label_id} label={label!} size="sm" />
      ))}
      {remainingCount > 0 && (
        <span className="text-xs text-text-secondary px-1.5 py-0.5 bg-bg-secondary rounded">
          +{remainingCount}
        </span>
      )}
    </div>
  );
}

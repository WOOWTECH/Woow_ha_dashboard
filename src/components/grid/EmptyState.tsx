"use client";

import React from "react";
import { SearchX, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface EmptyStateProps {
  message?: string;
  description?: string;
  onClearFilters?: () => void;
  className?: string;
}

export function EmptyState({
  message = "No items found",
  description = "Try adjusting your search or filters",
  onClearFilters,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex-1 flex flex-col items-center justify-center p-8 text-center",
        className
      )}
    >
      <SearchX className="w-12 h-12 text-text-secondary mb-4" />
      <h3 className="text-lg font-medium text-text-primary mb-1">{message}</h3>
      <p className="text-sm text-text-secondary mb-4">{description}</p>
      {onClearFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm rounded-lg",
            "bg-bg-secondary hover:bg-bg-secondary/80",
            "text-text-primary transition-colors"
          )}
        >
          <X className="w-4 h-4" />
          Clear all filters
        </button>
      )}
    </div>
  );
}

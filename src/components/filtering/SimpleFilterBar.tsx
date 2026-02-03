"use client";

import React from "react";
import { X, Filter } from "lucide-react";
import { SearchInput } from "./SearchInput";
import { MultiSelector, type SelectorOption } from "./MultiSelector";
import { cn } from "@/lib/utils/cn";

interface SimpleFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  areas: string[];
  onAreasChange: (values: string[]) => void;
  onClearAll: () => void;
  areaOptions: SelectorOption[];
  filteredCount: number;
  totalCount: number;
  searchPlaceholder?: string;
  className?: string;
}

export function SimpleFilterBar({
  search,
  onSearchChange,
  areas,
  onAreasChange,
  onClearAll,
  areaOptions,
  filteredCount,
  totalCount,
  searchPlaceholder = "Search by name...",
  className,
}: SimpleFilterBarProps) {
  const isFiltered = search.length > 0 || areas.length > 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 p-4 bg-black/[0.02] dark:bg-white/[0.02]",
        className
      )}
    >
      {/* Row 1: Search and Result Count */}
      <div className="flex items-center gap-3">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          autoFocus
        />
        <div className="flex items-center gap-2 text-sm whitespace-nowrap">
          <span className="text-text-primary font-medium">{filteredCount}</span>
          <span className="text-text-secondary">of {totalCount}</span>
        </div>
      </div>

      {/* Row 2: Area Filter */}
      {areaOptions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-text-secondary mr-1">
            <Filter className="w-4 h-4" />
          </div>

          <MultiSelector
            label="Area"
            options={areaOptions}
            selected={areas}
            onChange={onAreasChange}
            placeholder="Search areas..."
          />

          {isFiltered && (
            <button
              type="button"
              onClick={onClearAll}
              className={cn(
                "flex items-center gap-1 px-3 py-2 text-sm rounded-lg",
                "text-text-secondary hover:text-text-primary",
                "hover:bg-bg-secondary transition-colors"
              )}
            >
              <X className="w-4 h-4" />
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  );
}

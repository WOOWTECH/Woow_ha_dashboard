"use client";

import React from "react";
import { X, Filter } from "lucide-react";
import { SearchInput } from "./SearchInput";
import { MultiSelector, type SelectorOption } from "./MultiSelector";
import { cn } from "@/lib/utils/cn";

export interface FilterState {
  search: string;
  areas: string[];
  domains: string[];
  labels: string[];
  states: string[];
}

interface FilterBarProps {
  filters: FilterState;
  onSearchChange: (value: string) => void;
  onAreasChange: (values: string[]) => void;
  onDomainsChange: (values: string[]) => void;
  onLabelsChange: (values: string[]) => void;
  onStatesChange: (values: string[]) => void;
  onClearAll: () => void;
  areaOptions: SelectorOption[];
  domainOptions: SelectorOption[];
  labelOptions: SelectorOption[];
  stateOptions: SelectorOption[];
  filteredCount: number;
  totalCount: number;
  className?: string;
}

export function FilterBar({
  filters,
  onSearchChange,
  onAreasChange,
  onDomainsChange,
  onLabelsChange,
  onStatesChange,
  onClearAll,
  areaOptions,
  domainOptions,
  labelOptions,
  stateOptions,
  filteredCount,
  totalCount,
  className,
}: FilterBarProps) {
  const activeFilterCount =
    filters.areas.length +
    filters.domains.length +
    filters.labels.length +
    filters.states.length +
    (filters.search ? 1 : 0);

  const isFiltered = activeFilterCount > 0;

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
          value={filters.search}
          onChange={onSearchChange}
          placeholder="Search by name or entity ID..."
          autoFocus
        />
        <div className="flex items-center gap-2 text-sm whitespace-nowrap">
          <span className="text-text-primary font-medium">{filteredCount}</span>
          <span className="text-text-secondary">of {totalCount}</span>
        </div>
      </div>

      {/* Row 2: Filter Selectors */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 text-text-secondary mr-1">
          <Filter className="w-4 h-4" />
        </div>

        <MultiSelector
          label="Area"
          options={areaOptions}
          selected={filters.areas}
          onChange={onAreasChange}
          placeholder="Search areas..."
        />

        <MultiSelector
          label="Domain"
          options={domainOptions}
          selected={filters.domains}
          onChange={onDomainsChange}
          placeholder="Search domains..."
        />

        <MultiSelector
          label="Labels"
          options={labelOptions}
          selected={filters.labels}
          onChange={onLabelsChange}
          placeholder="Search labels..."
        />

        <MultiSelector
          label="State"
          options={stateOptions}
          selected={filters.states}
          onChange={onStatesChange}
          placeholder="Search states..."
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
    </div>
  );
}

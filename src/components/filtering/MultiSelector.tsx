"use client";

import React, { useState, useRef, useMemo, useCallback } from "react";
import { ChevronDown, Check, X } from "lucide-react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { cn } from "@/lib/utils/cn";

export interface SelectorOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

interface MultiSelectorProps {
  label: string;
  options: SelectorOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  className?: string;
  maxDisplayChips?: number;
}

export function MultiSelector({
  label,
  options,
  selected,
  onChange,
  placeholder,
  className,
  maxDisplayChips = 2,
}: MultiSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!search) return options;
    const lowerSearch = search.toLowerCase();
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(lowerSearch)
    );
  }, [options, search]);

  // Get selected option objects for display
  const selectedOptions = useMemo(() => {
    return options.filter((opt) => selected.includes(opt.value));
  }, [options, selected]);

  const handleToggle = useCallback(
    (value: string) => {
      if (selected.includes(value)) {
        onChange(selected.filter((v) => v !== value));
      } else {
        onChange([...selected, value]);
      }
    },
    [selected, onChange]
  );

  const handleSelectAll = () => {
    onChange(options.map((opt) => opt.value));
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const handleRemoveChip = (value: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selected.filter((v) => v !== value));
  };

  const handleOpen = () => {
    setIsOpen(true);
    setSearch("");
    setTimeout(() => searchInputRef.current?.focus(), 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleOpen}
        className={cn(
          "flex items-center gap-2 px-3 py-2.5 text-sm rounded-[20px]",
          "bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-transparent",
          "shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]",
          "hover:bg-white/90 dark:hover:bg-slate-900/80 transition-colors",
          "min-w-[120px]",
          isOpen && "ring-2 ring-accent/50"
        )}
      >
        <span className="text-text-primary">{label}</span>
        {selected.length > 0 && (
          <span className="px-1.5 py-0.5 text-xs rounded-full bg-accent text-white">
            {selected.length}
          </span>
        )}
        <ChevronDown
          className={cn(
            "w-4 h-4 text-text-secondary ml-auto transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className={cn(
            "absolute top-full left-0 mt-1 z-50",
            "w-64 max-h-80 overflow-hidden",
            "bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-transparent rounded-[20px]",
            "shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)]",
            "flex flex-col"
          )}
          onKeyDown={handleKeyDown}
        >
          {/* Search within dropdown */}
          <div className="p-2 bg-black/[0.02] dark:bg-white/[0.02]">
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={placeholder || `Search ${label.toLowerCase()}...`}
              className={cn(
                "w-full px-3 py-2 text-sm rounded-[12px]",
                "bg-white/60 dark:bg-slate-800/60 border border-transparent",
                "text-text-primary placeholder:text-text-secondary",
                "focus:outline-none focus:ring-2 focus:ring-accent/50"
              )}
            />
          </div>

          {/* Quick Actions */}
          <div className="flex items-center justify-between px-2 py-1.5 bg-black/[0.02] dark:bg-white/[0.02] text-xs">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-accent hover:underline"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="text-text-secondary hover:text-text-primary"
            >
              Clear
            </button>
          </div>

          {/* Selected Chips */}
          {selectedOptions.length > 0 && (
            <div className="flex flex-wrap gap-1 p-2 bg-black/[0.03] dark:bg-white/[0.03]">
              {selectedOptions.slice(0, maxDisplayChips).map((opt) => (
                <span
                  key={opt.value}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-accent/20 text-accent"
                >
                  {opt.label}
                  <button
                    type="button"
                    onClick={(e) => handleRemoveChip(opt.value, e)}
                    className="hover:bg-accent/30 rounded-full"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {selectedOptions.length > maxDisplayChips && (
                <span className="px-2 py-0.5 text-xs text-text-secondary">
                  +{selectedOptions.length - maxDisplayChips} more
                </span>
              )}
            </div>
          )}

          {/* Options List */}
          <div className="flex-1 overflow-y-auto max-h-48">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-sm text-text-secondary text-center">
                No options found
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = selected.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleToggle(option.value)}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-2 text-sm text-left",
                      "hover:bg-bg-secondary transition-colors",
                      isSelected && "bg-accent/10"
                    )}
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
                    {option.icon && (
                      <span className="text-text-secondary">{option.icon}</span>
                    )}
                    <span className="flex-1 truncate text-text-primary">
                      {option.label}
                    </span>
                    {option.count !== undefined && (
                      <span className="text-xs text-text-secondary">
                        {option.count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

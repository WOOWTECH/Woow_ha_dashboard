"use client";

import React, { useState, useRef, useMemo } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ChevronDown, Search, X, Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import Fuse from "fuse.js";

export interface EntityOption {
  entityId: string;
  friendlyName: string;
  domain: string;
}

interface EntitySelectorProps {
  entities: EntityOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  maxSelection?: number;
  placeholder?: string;
  className?: string;
}

const MAX_DEFAULT = 10;

export function EntitySelector({
  entities,
  selected,
  onChange,
  maxSelection = MAX_DEFAULT,
  placeholder = "Select entities...",
  className,
}: EntitySelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 150);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside(dropdownRef, () => setOpen(false), open);

  // Fuse.js for fuzzy search
  const fuse = useMemo(
    () =>
      new Fuse(entities, {
        keys: ["friendlyName", "entityId"],
        threshold: 0.4,
        includeScore: true,
      }),
    [entities]
  );

  // Filter entities
  const filteredEntities = useMemo(() => {
    if (!debouncedSearch.trim()) {
      return entities;
    }
    return fuse.search(debouncedSearch).map((r) => r.item);
  }, [entities, debouncedSearch, fuse]);

  // Group by domain
  const groupedEntities = useMemo(() => {
    const groups: Record<string, EntityOption[]> = {};
    for (const entity of filteredEntities) {
      if (!groups[entity.domain]) {
        groups[entity.domain] = [];
      }
      groups[entity.domain].push(entity);
    }
    // Sort domains alphabetically
    return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredEntities]);

  const handleToggle = (entityId: string) => {
    if (selected.includes(entityId)) {
      onChange(selected.filter((id) => id !== entityId));
    } else if (selected.length < maxSelection) {
      onChange([...selected, entityId]);
    }
  };

  const handleRemove = (entityId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selected.filter((id) => id !== entityId));
  };

  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const getEntityName = (entityId: string) => {
    const entity = entities.find((e) => e.entityId === entityId);
    return entity?.friendlyName || entityId;
  };

  return (
    <div className={cn("relative", className)} ref={dropdownRef}>
      {/* Trigger */}
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors text-left",
          open ? "border-accent bg-bg-secondary" : "border-border bg-bg-secondary hover:border-text-secondary"
        )}
      >
        <Search className="w-4 h-4 text-text-secondary flex-shrink-0" />
        <span className="flex-1 text-sm text-text-secondary truncate">
          {selected.length === 0
            ? placeholder
            : `${selected.length} selected`}
        </span>
        {selected.length > 0 && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              handleClearAll(e as unknown as React.MouseEvent);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                handleClearAll(e as unknown as React.MouseEvent);
              }
            }}
            className="p-0.5 rounded hover:bg-bg-primary cursor-pointer"
          >
            <X className="w-3.5 h-3.5 text-text-secondary" />
          </span>
        )}
        <ChevronDown
          className={cn(
            "w-4 h-4 text-text-secondary transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border border-border bg-bg-card shadow-lg z-20 max-h-80 overflow-hidden flex flex-col">
          {/* Search Input */}
          <div className="p-2 border-b border-border">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-bg-secondary">
              <Search className="w-4 h-4 text-text-secondary" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search entities..."
                autoFocus
                className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
              />
              {search && (
                <button onClick={() => setSearch("")}>
                  <X className="w-3.5 h-3.5 text-text-secondary" />
                </button>
              )}
            </div>
          </div>

          {/* Entity List */}
          <div className="flex-1 overflow-y-auto">
            {groupedEntities.length === 0 ? (
              <div className="p-4 text-center text-sm text-text-secondary">
                No entities found
              </div>
            ) : (
              groupedEntities.map(([domain, domainEntities]) => (
                <div key={domain}>
                  <div className="px-3 py-1.5 text-xs font-medium text-text-secondary bg-bg-secondary sticky top-0">
                    {formatDomain(domain)} ({domainEntities.length})
                  </div>
                  {domainEntities.map((entity) => {
                    const isSelected = selected.includes(entity.entityId);
                    const isDisabled = !isSelected && selected.length >= maxSelection;

                    return (
                      <button
                        key={entity.entityId}
                        onClick={() => handleToggle(entity.entityId)}
                        disabled={isDisabled}
                        className={cn(
                          "w-full flex items-center gap-2 px-3 py-2 text-left transition-colors",
                          isSelected
                            ? "bg-accent/10 text-accent"
                            : isDisabled
                            ? "text-text-secondary opacity-50 cursor-not-allowed"
                            : "text-text-primary hover:bg-bg-secondary"
                        )}
                      >
                        <div
                          className={cn(
                            "w-4 h-4 rounded border flex items-center justify-center flex-shrink-0",
                            isSelected
                              ? "bg-accent border-accent"
                              : "border-border"
                          )}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm truncate">{entity.friendlyName}</div>
                          <div className="text-xs text-text-secondary truncate">
                            {entity.entityId}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2 border-t border-border text-xs text-text-secondary text-center">
            {selected.length} / {maxSelection} selected
          </div>
        </div>
      )}

      {/* Selected Chips */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {selected.map((entityId) => (
            <span
              key={entityId}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent/10 text-accent text-xs"
            >
              <span className="truncate max-w-32">{getEntityName(entityId)}</span>
              <button
                onClick={(e) => handleRemove(entityId, e)}
                className="hover:bg-accent/20 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDomain(domain: string): string {
  return domain
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

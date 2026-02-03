"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import type { HassEntity } from "@/types/ha";
import { Search, X, Plus, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { getEntityColor } from "@/components/charts";

interface EntitySelectorProps {
  entities: Record<string, HassEntity>;
  selectedEntityIds: string[];
  onSelectionChange: (entityIds: string[]) => void;
  maxEntities?: number;
  className?: string;
}

const DOMAIN_LABELS: Record<string, string> = {
  sensor: "Sensors",
  binary_sensor: "Binary Sensors",
  switch: "Switches",
  light: "Lights",
  climate: "Climate",
  cover: "Covers",
  media_player: "Media Players",
  fan: "Fans",
  vacuum: "Vacuums",
  lock: "Locks",
  input_number: "Input Numbers",
  input_boolean: "Input Booleans",
  counter: "Counters",
  number: "Numbers",
};

export function EntitySelector({
  entities,
  selectedEntityIds,
  onSelectionChange,
  maxEntities = 10,
  className,
}: EntitySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Get unique domains from entities
  const availableDomains = useMemo(() => {
    const domains = new Set<string>();
    Object.keys(entities).forEach((entityId) => {
      const domain = entityId.split(".")[0];
      if (DOMAIN_LABELS[domain]) {
        domains.add(domain);
      }
    });
    return Array.from(domains).sort();
  }, [entities]);

  // Filter entities based on search and domain
  const filteredEntities = useMemo(() => {
    const searchLower = search.toLowerCase();

    return Object.values(entities)
      .filter((entity) => {
        // Exclude already selected
        if (selectedEntityIds.includes(entity.entity_id)) return false;

        // Domain filter
        const domain = entity.entity_id.split(".")[0];
        if (domainFilter && domain !== domainFilter) return false;

        // Skip domains without history support
        if (!DOMAIN_LABELS[domain]) return false;

        // Search filter
        if (search) {
          const friendlyName = (entity.attributes.friendly_name || "").toLowerCase();
          const entityId = entity.entity_id.toLowerCase();
          return friendlyName.includes(searchLower) || entityId.includes(searchLower);
        }

        return true;
      })
      .slice(0, 50); // Limit for performance
  }, [entities, selectedEntityIds, search, domainFilter]);

  // Get selected entity objects
  const selectedEntities = useMemo(
    () => selectedEntityIds.map((id) => entities[id]).filter(Boolean),
    [entities, selectedEntityIds]
  );

  const handleAddEntity = (entityId: string) => {
    if (selectedEntityIds.length < maxEntities) {
      onSelectionChange([...selectedEntityIds, entityId]);
      setSearch("");
    }
  };

  const handleRemoveEntity = (entityId: string) => {
    onSelectionChange(selectedEntityIds.filter((id) => id !== entityId));
  };

  // Focus input when dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  return (
    <div className={cn("relative", className)}>
      {/* Selected Entities */}
      <div className="flex flex-wrap gap-2 mb-3">
        {selectedEntities.map((entity, index) => (
          <SelectedEntityChip
            key={entity.entity_id}
            entity={entity}
            color={getEntityColor(index)}
            onRemove={() => handleRemoveEntity(entity.entity_id)}
          />
        ))}

        {selectedEntityIds.length < maxEntities && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-1 px-4 py-2 rounded-[12px]
                       bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-transparent
                       shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]
                       text-text-secondary hover:text-text-primary hover:bg-white/90 dark:hover:bg-slate-900/80
                       text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add entity</span>
          </button>
        )}
      </div>

      {/* Capacity indicator */}
      {selectedEntityIds.length > 0 && (
        <p className="text-xs text-text-tertiary mb-2">
          {selectedEntityIds.length} / {maxEntities} entities selected
        </p>
      )}

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Selector Panel */}
          <div className="absolute top-full left-0 mt-2 z-20 w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-transparent rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] overflow-hidden">
            {/* Search Input */}
            <div className="p-3 bg-black/[0.02] dark:bg-white/[0.02]">
              <div className="flex items-center gap-2 px-3 py-2.5 bg-white/60 dark:bg-slate-800/60 rounded-[12px]">
                <Search className="w-4 h-4 text-text-tertiary" />
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search entities..."
                  className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
                />
                {search && (
                  <button onClick={() => setSearch("")}>
                    <X className="w-4 h-4 text-text-tertiary hover:text-text-primary" />
                  </button>
                )}
              </div>
            </div>

            {/* Domain Filter */}
            <div className="px-3 py-2 bg-black/[0.03] dark:bg-white/[0.03] flex gap-2 overflow-x-auto">
              <DomainButton
                label="All"
                active={domainFilter === null}
                onClick={() => setDomainFilter(null)}
              />
              {availableDomains.map((domain) => (
                <DomainButton
                  key={domain}
                  label={DOMAIN_LABELS[domain] || domain}
                  active={domainFilter === domain}
                  onClick={() => setDomainFilter(domain)}
                />
              ))}
            </div>

            {/* Entity List */}
            <div className="max-h-64 overflow-y-auto">
              {filteredEntities.length === 0 ? (
                <div className="p-4 text-center text-text-tertiary text-sm">
                  No entities found
                </div>
              ) : (
                <div className="p-2">
                  {filteredEntities.map((entity) => (
                    <EntityRow
                      key={entity.entity_id}
                      entity={entity}
                      onClick={() => handleAddEntity(entity.entity_id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

interface SelectedEntityChipProps {
  entity: HassEntity;
  color: string;
  onRemove: () => void;
}

function SelectedEntityChip({ entity, color, onRemove }: SelectedEntityChipProps) {
  const name = entity.attributes.friendly_name || entity.entity_id.split(".")[1];

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-bg-secondary"
      style={{ borderLeft: `3px solid ${color}` }}
    >
      <span className="text-sm text-text-primary truncate max-w-32">{name}</span>
      <button
        onClick={onRemove}
        className="text-text-tertiary hover:text-text-primary transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

interface DomainButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function DomainButton({ label, active, onClick }: DomainButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
        active
          ? "bg-accent text-white"
          : "bg-bg-secondary text-text-secondary hover:text-text-primary"
      )}
    >
      {label}
    </button>
  );
}

interface EntityRowProps {
  entity: HassEntity;
  onClick: () => void;
}

function EntityRow({ entity, onClick }: EntityRowProps) {
  const name = entity.attributes.friendly_name || entity.entity_id.split(".")[1];
  const domain = entity.entity_id.split(".")[0];

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-bg-secondary transition-colors text-left"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary truncate">{name}</p>
        <p className="text-xs text-text-tertiary truncate">{entity.entity_id}</p>
      </div>
      <span className="text-xs text-text-tertiary px-2 py-0.5 bg-bg-tertiary rounded">
        {domain}
      </span>
    </button>
  );
}

"use client";

import React, { useState, useMemo, memo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useSidebar } from "@/context/SidebarContext";
import { useFilterState } from "@/hooks/useFilterState";
import { useRegistryStore, useLabelUsageCounts } from "@/stores/registryStore";
import { EntityCard } from "@/components/entities";
import { Card } from "@/components/ui/Card";
import { EntityDetailModal } from "@/components/entities";
import { LabelChip } from "@/components/labels";
import { SearchInput, MultiSelector, type SelectorOption } from "@/components/filtering";
import type { HassEntity } from "@/types/ha";
import type { LabelRegistryEntry } from "@/stores/types";
import { Tag, ChevronRight, Filter, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getLabelColorByHex } from "@/lib/constants/labelColors";

export function LabelsView() {
  const { activeItemId } = useSidebar();
  const labels = useRegistryStore((state) => state.labels);
  const labelUsageCounts = useLabelUsageCounts();

  const [selectedEntity, setSelectedEntity] = useState<HassEntity | null>(null);

  // Sort labels alphabetically
  const sortedLabels = useMemo(() => {
    return [...labels].sort((a, b) => a.name.localeCompare(b.name));
  }, [labels]);

  // If a label is selected, show its entities
  if (activeItemId) {
    return (
      <LabelDetailView
        labelId={activeItemId}
        onSelectEntity={setSelectedEntity}
        selectedEntity={selectedEntity}
        onCloseModal={() => setSelectedEntity(null)}
      />
    );
  }

  // Browse Mode - Grid View
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Labels</h1>
          <p className="text-text-secondary mt-1">
            {labels.length} label{labels.length !== 1 ? "s" : ""} configured
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="popLayout">
          {sortedLabels.map((label) => (
            <LabelCard
              key={label.label_id}
              label={label}
              counts={labelUsageCounts[label.label_id]}
            />
          ))}
        </AnimatePresence>
      </div>

      {labels.length === 0 && (
        <div className="text-center py-12 text-text-secondary">
          <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No labels configured in Home Assistant</p>
          <p className="text-sm mt-2">
            Create labels in Home Assistant Settings to organize your entities
          </p>
        </div>
      )}
    </div>
  );
}

interface LabelCardProps {
  label: LabelRegistryEntry;
  counts?: { entities: number; devices: number; areas: number; total: number };
}

const LabelCard = memo(function LabelCard({ label, counts }: LabelCardProps) {
  const { setActiveItemId } = useSidebar();
  const color = getLabelColorByHex(label.color);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    >
      <Card
        interactive
        onClick={() => setActiveItemId(label.label_id)}
        className="group"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: color.hex }}
              />
              <h3 className="font-medium text-text-primary truncate">
                {label.name}
              </h3>
            </div>
            <p className="text-sm text-text-secondary">
              {counts?.entities || 0} entities · {counts?.devices || 0} devices
            </p>
            {label.description && (
              <p className="text-xs text-text-secondary mt-1 truncate">
                {label.description}
              </p>
            )}
          </div>
          <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-accent transition-colors flex-shrink-0" />
        </div>
      </Card>
    </motion.div>
  );
});

interface LabelDetailViewProps {
  labelId: string;
  onSelectEntity: (entity: HassEntity) => void;
  selectedEntity: HassEntity | null;
  onCloseModal: () => void;
}

function LabelDetailView({
  labelId,
  onSelectEntity,
  selectedEntity,
  onCloseModal,
}: LabelDetailViewProps) {
  const { entities } = useHomeAssistant();
  const labelById = useRegistryStore((state) => state.labelById);
  const entityRegistry = useRegistryStore((state) => state.entities);

  const label = labelById.get(labelId);

  // Filter state
  const { filters, setSearch, setDomains, clearAll } = useFilterState();

  // Get entities that have this label
  const labelEntities = useMemo(() => {
    const entityIds = entityRegistry
      .filter((e) => e.labels?.includes(labelId))
      .map((e) => e.entity_id);

    return entityIds
      .map((id) => entities[id])
      .filter((e): e is HassEntity => e !== undefined)
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [labelId, entityRegistry, entities]);

  // Get domain options from entities with this label
  const domainOptions: SelectorOption[] = useMemo(() => {
    const domainCounts = new Map<string, number>();
    for (const entity of labelEntities) {
      const domain = entity.entity_id.split(".")[0];
      domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
    }
    return Array.from(domainCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([domain, count]) => ({
        value: domain,
        label: `${formatDomainLabel(domain)} (${count})`,
      }));
  }, [labelEntities]);

  // Filter entities by search and domain
  const filteredEntities = useMemo(() => {
    let result = labelEntities;

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter((entity) => {
        const name = entity.attributes.friendly_name || entity.entity_id;
        return (
          name.toLowerCase().includes(searchLower) ||
          entity.entity_id.toLowerCase().includes(searchLower)
        );
      });
    }

    // Domain filter
    if (filters.domains.length > 0) {
      result = result.filter((entity) => {
        const domain = entity.entity_id.split(".")[0];
        return filters.domains.includes(domain);
      });
    }

    return result;
  }, [labelEntities, filters.search, filters.domains]);

  const isFiltered = filters.search.length > 0 || filters.domains.length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center gap-3">
          {label && <LabelChip label={label} size="md" />}
          <span className="text-text-secondary">
            {labelEntities.length} entities
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 p-4 bg-black/[0.03] dark:bg-white/[0.03]">
        {/* Row 1: Search and Result Count */}
        <div className="flex items-center gap-3">
          <SearchInput
            value={filters.search}
            onChange={setSearch}
            placeholder="Search entities..."
            autoFocus
          />
          <div className="flex items-center gap-2 text-sm whitespace-nowrap">
            <span className="text-text-primary font-medium">{filteredEntities.length}</span>
            <span className="text-text-secondary">of {labelEntities.length}</span>
          </div>
        </div>

        {/* Row 2: Domain Filter */}
        {domainOptions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 text-text-secondary mr-1">
              <Filter className="w-4 h-4" />
            </div>

            <MultiSelector
              label="Domain"
              options={domainOptions}
              selected={filters.domains}
              onChange={setDomains}
              placeholder="Search domains..."
            />

            {isFiltered && (
              <button
                type="button"
                onClick={clearAll}
                className="flex items-center gap-1 px-3 py-2 text-sm rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
              >
                <X className="w-4 h-4" />
                Clear all
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredEntities.map((entity) => (
              <EntityCard
                key={entity.entity_id}
                entity={entity}
                onClick={() => onSelectEntity(entity)}
              />
            ))}
          </AnimatePresence>
        </div>

        {filteredEntities.length === 0 && (
          <div className="text-center py-12 text-text-secondary">
            <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>
              {labelEntities.length === 0
                ? "No entities have this label"
                : "No entities match your filters"}
            </p>
          </div>
        )}
      </div>

      <EntityDetailModal
        entity={selectedEntity}
        isOpen={!!selectedEntity}
        onClose={onCloseModal}
      />
    </div>
  );
}

function formatDomainLabel(domain: string): string {
  return domain
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

"use client";

import React, { useState, useMemo, memo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useAreasWithCounts, useEntitiesByArea } from "@/hooks/useRegistry";
import { useSidebar } from "@/context/SidebarContext";
import { useFilterState } from "@/hooks/useFilterState";
import { EntityCard } from "@/components/entities";
import { EntityDetailModal } from "@/components/entities";
import { SearchInput, MultiSelector, type SelectorOption } from "@/components/filtering";
import type { HassEntity } from "@/types/ha";
import { Home, ChevronRight, Filter, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function AreasView() {
  const { entities, areas, callService } = useHomeAssistant();
  const { activeItemId } = useSidebar();
  const areasWithCounts = useAreasWithCounts();
  const [selectedEntity, setSelectedEntity] = useState<HassEntity | null>(null);

  // If an area is selected, show its entities
  if (activeItemId) {
    return (
      <AreaDetailView
        areaId={activeItemId}
        onSelectEntity={setSelectedEntity}
        selectedEntity={selectedEntity}
        onCloseModal={() => setSelectedEntity(null)}
      />
    );
  }

  // Otherwise show all areas
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Areas</h1>
        <p className="text-text-secondary mt-1">
          {areas.length} areas configured
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="popLayout">
          {areasWithCounts.map((area) => (
            <AreaCard key={area.area_id} area={area} />
          ))}
        </AnimatePresence>
      </div>

      {areas.length === 0 && (
        <div className="text-center py-12 text-text-secondary">
          <Home className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No areas configured in Home Assistant</p>
        </div>
      )}
    </div>
  );
}

interface AreaCardProps {
  area: {
    area_id: string;
    name: string;
    entityCount: number;
    deviceCount: number;
  };
}

const AreaCard = memo(function AreaCard({ area }: AreaCardProps) {
  const { setActiveItem } = useSidebar();

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={() => setActiveItem("areas", area.area_id)}
      className="p-4 rounded-xl bg-bg-card border border-border hover:border-accent/50
                 transition-colors text-left group"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium text-text-primary">{area.name}</h3>
          <p className="text-sm text-text-secondary mt-1">
            {area.entityCount} entities · {area.deviceCount} devices
          </p>
        </div>
        <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-accent transition-colors" />
      </div>
    </motion.button>
  );
});

interface AreaDetailViewProps {
  areaId: string;
  onSelectEntity: (entity: HassEntity) => void;
  selectedEntity: HassEntity | null;
  onCloseModal: () => void;
}

function AreaDetailView({
  areaId,
  onSelectEntity,
  selectedEntity,
  onCloseModal,
}: AreaDetailViewProps) {
  const { areas } = useHomeAssistant();
  const areaEntities = useEntitiesByArea(areaId);

  // Filter state
  const { filters, setSearch, setDomains, clearAll } = useFilterState();

  const area = areas.find((a) => a.area_id === areaId);

  // Get domain options from entities in this area
  const domainOptions: SelectorOption[] = useMemo(() => {
    const domainCounts = new Map<string, number>();
    for (const entity of areaEntities) {
      const domain = entity.entity_id.split(".")[0];
      domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
    }
    return Array.from(domainCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([domain, count]) => ({
        value: domain,
        label: `${formatDomainLabel(domain)} (${count})`,
      }));
  }, [areaEntities]);

  // Filter entities by search and domain
  const filteredEntities = useMemo(() => {
    let result = areaEntities;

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
  }, [areaEntities, filters.search, filters.domains]);

  const isFiltered = filters.search.length > 0 || filters.domains.length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-text-primary">
          {area?.name || "Unknown Area"}
        </h1>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 p-4 bg-bg-card border-b border-border">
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
            <span className="text-text-secondary">of {areaEntities.length}</span>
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
            <Home className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>
              {areaEntities.length === 0
                ? "No entities in this area"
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

"use client";

import React, { useState, useMemo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useDomainCounts } from "@/hooks/useRegistry";
import { useSidebar } from "@/context/SidebarContext";
import { useFilterState } from "@/hooks/useFilterState";
import { useFilteredEntities } from "@/hooks/useFilteredEntities";
import { EntityCard } from "@/components/entities";
import { SimpleFilterBar, type SelectorOption } from "@/components/filtering";
import { DataGrid } from "@/components/grid";
import { Layers, ChevronRight, List, Grid3X3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Domain display names
const DOMAIN_LABELS: Record<string, string> = {
  light: "Lights",
  switch: "Switches",
  sensor: "Sensors",
  binary_sensor: "Binary Sensors",
  climate: "Climate",
  media_player: "Media Players",
  cover: "Covers",
  fan: "Fans",
  lock: "Locks",
  camera: "Cameras",
  automation: "Automations",
  scene: "Scenes",
  script: "Scripts",
  // Helper domains
  input_boolean: "Input Booleans",
  input_number: "Input Numbers",
  input_select: "Input Selects",
  input_text: "Input Texts",
  input_datetime: "Input Datetimes",
  input_button: "Input Buttons",
  timer: "Timers",
  counter: "Counters",
  schedule: "Schedules",
  group: "Groups",
  // Other domains
  person: "People",
  zone: "Zones",
  weather: "Weather",
  sun: "Sun",
  device_tracker: "Device Trackers",
  vacuum: "Vacuums",
  water_heater: "Water Heaters",
  button: "Buttons",
  number: "Numbers",
  select: "Selects",
  text: "Texts",
  date: "Dates",
  time: "Times",
  datetime: "Datetimes",
  humidifier: "Humidifiers",
  alarm_control_panel: "Alarm Panels",
  remote: "Remotes",
  siren: "Sirens",
  update: "Updates",
  event: "Events",
  image: "Images",
  tts: "Text-to-Speech",
  stt: "Speech-to-Text",
  conversation: "Conversations",
  notify: "Notifications",
  persistent_notification: "Persistent Notifications",
};

type ViewMode = "domains" | "all";

export function EntitiesView() {
  const { entities } = useHomeAssistant();
  const { activeItemId, setActiveItem } = useSidebar();
  const domainCounts = useDomainCounts();
  const [viewMode, setViewMode] = useState<ViewMode>("domains");

  // If a domain is selected, show its entities with filtering
  if (activeItemId) {
    return <DomainDetailView domain={activeItemId} />;
  }

  // Toggle between domain cards and all entities view
  if (viewMode === "all") {
    return (
      <AllEntitiesView onSwitchToDomains={() => setViewMode("domains")} />
    );
  }

  // Sort domains by count (descending)
  const sortedDomains = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([domain, count]) => ({ domain, count }));

  const totalEntities = Object.values(entities).length;

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 pb-0">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">
              All Entities
            </h1>
            <p className="text-text-secondary mt-1">
              {totalEntities} entities across {sortedDomains.length} domains
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("domains")}
              className="p-2 rounded-lg transition-colors bg-accent text-white"
              title="Domain view"
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("all")}
              className="p-2 rounded-lg transition-colors bg-bg-secondary text-text-secondary hover:text-text-primary"
              title="All entities view"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {sortedDomains.map(({ domain, count }) => (
              <DomainCard key={domain} domain={domain} count={count} />
            ))}
          </AnimatePresence>
        </div>

        {sortedDomains.length === 0 && (
          <div className="text-center py-12 text-text-secondary">
            <Layers className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No entities found</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface DomainCardProps {
  domain: string;
  count: number;
}

function DomainCard({ domain, count }: DomainCardProps) {
  const { setActiveItemId } = useSidebar();

  const label = DOMAIN_LABELS[domain] || domain.replace(/_/g, " ");

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={() => setActiveItemId(domain)}
      className="p-4 rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.3)]
                 transition-all text-left group"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium text-text-primary capitalize">{label}</h3>
          <p className="text-sm text-text-secondary mt-1">
            {count} {count === 1 ? "entity" : "entities"}
          </p>
        </div>
        <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-accent transition-colors" />
      </div>
    </motion.button>
  );
}

interface AllEntitiesViewProps {
  onSwitchToDomains: () => void;
}

function AllEntitiesView({ onSwitchToDomains }: AllEntitiesViewProps) {
  const { entities, areas, registry } = useHomeAssistant();

  // Filter state
  const {
    filters,
    setSearch,
    setAreas,
    clearAll,
  } = useFilterState();

  // Get all entities as array
  const entityList = useMemo(() => Object.values(entities), [entities]);

  // Build entity-to-area map
  const entityToArea = useMemo(() => {
    return registry?.entityToArea || new Map<string, string>();
  }, [registry]);

  // Filtered entities
  const { filtered, filteredCount, totalCount } = useFilteredEntities(
    entityList,
    filters,
    { entityToArea }
  );

  // Build filter options
  const areaOptions: SelectorOption[] = useMemo(() => {
    const opts: SelectorOption[] = areas.map((area) => ({
      value: area.area_id,
      label: area.name,
    }));
    opts.unshift({ value: "none", label: "No Area" });
    return opts;
  }, [areas]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div>
          <h1 className="text-xl font-bold text-text-primary">All Entities</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onSwitchToDomains}
            className="p-2 rounded-lg bg-bg-secondary text-text-secondary hover:text-text-primary transition-colors"
            title="Domain view"
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
          <button
            className="p-2 rounded-lg bg-accent text-white"
            title="All entities view"
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* FilterBar */}
      <SimpleFilterBar
        search={filters.search}
        onSearchChange={setSearch}
        areas={filters.areas}
        onAreasChange={setAreas}
        onClearAll={clearAll}
        areaOptions={areaOptions}
        filteredCount={filteredCount}
        totalCount={totalCount}
        searchPlaceholder="Search by name or entity ID..."
      />

      {/* Virtualized Grid */}
      <DataGrid
        items={filtered}
        renderItem={(entity) => <EntityCard entity={entity} showArea />}
        emptyMessage="No entities match your filters"
        emptyDescription="Try adjusting your search or filter criteria"
        onClearFilters={clearAll}
      />
    </div>
  );
}

interface DomainDetailViewProps {
  domain: string;
}

function DomainDetailView({ domain }: DomainDetailViewProps) {
  const { entities, areas, registry } = useHomeAssistant();

  // Filter state
  const {
    filters,
    setSearch,
    setAreas,
    clearAll,
  } = useFilterState();

  // Get domain entities
  const domainEntities = useMemo(() => {
    return Object.values(entities).filter((entity) =>
      entity.entity_id.startsWith(`${domain}.`)
    );
  }, [entities, domain]);

  // Build entity-to-area map
  const entityToArea = useMemo(() => {
    return registry?.entityToArea || new Map<string, string>();
  }, [registry]);

  // Filtered entities
  const { filtered, filteredCount, totalCount } = useFilteredEntities(
    domainEntities,
    filters,
    { entityToArea }
  );

  // Build filter options
  const areaOptions: SelectorOption[] = useMemo(() => {
    const opts: SelectorOption[] = areas.map((area) => ({
      value: area.area_id,
      label: area.name,
    }));
    opts.unshift({ value: "none", label: "No Area" });
    return opts;
  }, [areas]);

  const label = DOMAIN_LABELS[domain] || domain.replace(/_/g, " ");

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <h1 className="text-xl font-bold text-text-primary capitalize">
          {label}
        </h1>
      </div>

      {/* FilterBar */}
      <SimpleFilterBar
        search={filters.search}
        onSearchChange={setSearch}
        areas={filters.areas}
        onAreasChange={setAreas}
        onClearAll={clearAll}
        areaOptions={areaOptions}
        filteredCount={filteredCount}
        totalCount={totalCount}
        searchPlaceholder="Search by name or entity ID..."
      />

      {/* Virtualized Grid */}
      <DataGrid
        items={filtered}
        renderItem={(entity) => <EntityCard entity={entity} showArea />}
        emptyMessage="No entities match your filters"
        emptyDescription="Try adjusting your search or filter criteria"
        onClearFilters={clearAll}
      />
    </div>
  );
}

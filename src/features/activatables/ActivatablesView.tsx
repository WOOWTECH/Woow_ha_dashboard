"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useSidebar } from "@/context/SidebarContext";
import { useFilterState } from "@/hooks/useFilterState";
import { EntityDetailModal } from "@/components/entities";
import { SimpleFilterBar, type SelectorOption } from "@/components/filtering";
import type { HassEntity } from "@/types/ha";
import { Play, Zap, Bot, Clock, Plus, Edit2, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EntityLabels } from "@/components/labels";
import { useRegistryStore } from "@/stores/registryStore";

type ActivatableType = "scenes" | "scripts" | "automations";

const TYPE_CONFIG: Record<ActivatableType, {
  label: string;
  icon: React.ReactNode;
  domain: string;
}> = {
  scenes: {
    label: "Scenes",
    icon: <Play className="w-5 h-5" />,
    domain: "scene",
  },
  scripts: {
    label: "Scripts",
    icon: <Zap className="w-5 h-5" />,
    domain: "script",
  },
  automations: {
    label: "Automations",
    icon: <Bot className="w-5 h-5" />,
    domain: "automation",
  },
};

interface ActivatablesViewProps {
  type: ActivatableType;
}

export function ActivatablesView({ type }: ActivatablesViewProps) {
  const router = useRouter();
  const { scenes, scripts, automations, callService, areas, registry } = useHomeAssistant();
  const { activeItemId } = useSidebar();
  const [selectedEntity, setSelectedEntity] = useState<HassEntity | null>(null);

  // Filter state
  const { filters, setSearch, setAreas, clearAll } = useFilterState();

  const config = TYPE_CONFIG[type];

  const items = useMemo(() => {
    switch (type) {
      case "scenes":
        return scenes;
      case "scripts":
        return scripts;
      case "automations":
        return automations;
      default:
        return [];
    }
  }, [type, scenes, scripts, automations]);

  // Build entity-to-area map
  const entityToArea = useMemo(() => {
    return registry?.entityToArea || new Map<string, string>();
  }, [registry]);

  // Filter items by search and area
  const filteredItems = useMemo(() => {
    let result = items;

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter((item) => {
        const name = item.attributes.friendly_name || item.entity_id;
        return (
          name.toLowerCase().includes(searchLower) ||
          item.entity_id.toLowerCase().includes(searchLower)
        );
      });
    }

    // Area filter
    if (filters.areas.length > 0) {
      result = result.filter((item) => {
        const areaId = entityToArea.get(item.entity_id);
        if (filters.areas.includes("none")) {
          if (!areaId) return true;
        }
        return areaId && filters.areas.includes(areaId);
      });
    }

    return result;
  }, [items, filters.search, filters.areas, entityToArea]);

  // Area options for filter
  const areaOptions: SelectorOption[] = useMemo(() => {
    const opts: SelectorOption[] = areas.map((area) => ({
      value: area.area_id,
      label: area.name,
    }));
    opts.unshift({ value: "none", label: "No Area" });
    return opts;
  }, [areas]);

  // If an item is selected, find it and show detail
  const selectedItem = activeItemId
    ? items.find((item) => item.entity_id === activeItemId)
    : null;

  const handleActivate = async (entity: HassEntity) => {
    const domain = entity.entity_id.split(".")[0];
    if (domain === "scene") {
      await callService("scene", "turn_on", {}, { entity_id: entity.entity_id });
    } else if (domain === "script") {
      await callService("script", "turn_on", {}, { entity_id: entity.entity_id });
    } else if (domain === "automation") {
      await callService("automation", "trigger", {}, { entity_id: entity.entity_id });
    }
  };

  const handleToggle = async (entity: HassEntity) => {
    const domain = entity.entity_id.split(".")[0];
    if (domain === "automation") {
      await callService("automation", "toggle", {}, { entity_id: entity.entity_id });
    } else {
      await handleActivate(entity);
    }
  };

  const handleEditScene = (entity: HassEntity) => {
    router.push(`/scenes/${encodeURIComponent(entity.entity_id)}/edit`);
  };

  const handleCreateScene = () => {
    router.push('/scenes/create');
  };

  const handleOpenScenesPage = () => {
    router.push('/scenes');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-accent">{config.icon}</span>
            <h1 className="text-xl font-bold text-text-primary">{config.label}</h1>
          </div>
          {type === "scenes" && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleOpenScenesPage}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-secondary text-text-primary
                           hover:bg-bg-secondary/80 transition-colors font-medium"
              >
                <ExternalLink className="w-4 h-4" />
                Full Page
              </button>
              <button
                onClick={handleCreateScene}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white
                           hover:bg-accent/90 transition-colors font-medium"
              >
                <Plus className="w-4 h-4" />
                Create Scene
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <SimpleFilterBar
        search={filters.search}
        onSearchChange={setSearch}
        areas={filters.areas}
        onAreasChange={setAreas}
        onClearAll={clearAll}
        areaOptions={areaOptions}
        filteredCount={filteredItems.length}
        totalCount={items.length}
        searchPlaceholder={`Search ${config.label.toLowerCase()}...`}
      />

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((entity) => (
              <ActivatableCard
                key={entity.entity_id}
                entity={entity}
                type={type}
                onActivate={() => handleActivate(entity)}
                onToggle={() => handleToggle(entity)}
                onClick={() => setSelectedEntity(entity)}
                onEdit={type === "scenes" ? () => handleEditScene(entity) : undefined}
              />
            ))}
          </AnimatePresence>
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-text-secondary">
            {config.icon}
            <p className="mt-4">
              {items.length === 0
                ? `No ${config.label.toLowerCase()} found`
                : `No ${config.label.toLowerCase()} match your filters`}
            </p>
          </div>
        )}
      </div>

      <EntityDetailModal
        entity={selectedEntity}
        isOpen={!!selectedEntity}
        onClose={() => setSelectedEntity(null)}
      />
    </div>
  );
}

interface ActivatableCardProps {
  entity: HassEntity;
  type: ActivatableType;
  onActivate: () => void;
  onToggle: () => void;
  onClick: () => void;
  onEdit?: () => void;
}

function ActivatableCard({
  entity,
  type,
  onActivate,
  onToggle,
  onClick,
  onEdit,
}: ActivatableCardProps) {
  const entities = useRegistryStore((state) => state.entities);
  const registryEntry = entities.find((e) => e.entity_id === entity.entity_id);

  const name = entity.attributes.friendly_name || entity.entity_id.split(".")[1];
  const lastTriggered = entity.attributes.last_triggered as string | undefined;
  const isOn = entity.state === "on";

  const formattedLastTriggered = lastTriggered
    ? new Date(lastTriggered).toLocaleString()
    : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="p-4 rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.3)]
                 transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <button
          onClick={onClick}
          className="flex-1 text-left"
        >
          <h3 className="font-medium text-text-primary">{name}</h3>
          {type === "automations" && (
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                isOn
                  ? "bg-state-on/20 text-state-on"
                  : "bg-state-off/20 text-state-off"
              }`}
            >
              {isOn ? "Enabled" : "Disabled"}
            </span>
          )}
        </button>
      </div>

      {formattedLastTriggered && (
        <div className="flex items-center gap-1 text-xs text-text-secondary mb-3">
          <Clock className="w-3 h-3" />
          <span>Last: {formattedLastTriggered}</span>
        </div>
      )}

      {registryEntry?.labels && registryEntry.labels.length > 0 && (
        <div className="mb-3">
          <EntityLabels labelIds={registryEntry.labels} />
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={onActivate}
          className="flex-1 px-3 py-2 rounded-lg bg-accent text-white text-sm font-medium
                     hover:bg-accent/90 transition-colors flex items-center justify-center gap-1"
        >
          <Play className="w-4 h-4" />
          {type === "scenes" ? "Activate" : type === "scripts" ? "Run" : "Trigger"}
        </button>
        {onEdit && (
          <button
            onClick={onEdit}
            className="px-3 py-2 rounded-lg bg-bg-secondary text-text-primary text-sm font-medium
                       hover:bg-bg-secondary/80 transition-colors"
            title="Edit scene"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
        {type === "automations" && (
          <button
            onClick={onToggle}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isOn
                ? "bg-bg-secondary text-text-primary hover:bg-bg-secondary/80"
                : "bg-state-on/20 text-state-on hover:bg-state-on/30"
            }`}
          >
            {isOn ? "Disable" : "Enable"}
          </button>
        )}
      </div>
    </motion.div>
  );
}

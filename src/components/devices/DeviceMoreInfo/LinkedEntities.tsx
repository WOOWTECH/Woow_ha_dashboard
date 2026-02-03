"use client";

import React, { useState, useMemo } from "react";
import type { HassEntity } from "@/types/ha";
import type { EntityRegistryEntry } from "@/stores/types";
import { EntityIcon } from "@/components/entities/EntityIcon";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores";
import { ChevronDown, ChevronRight, Power, Settings, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface LinkedEntitiesProps {
  entityIds: string[];
  onSelectEntity: (entityId: string) => void;
  className?: string;
}

export function LinkedEntities({ entityIds, onSelectEntity, className }: LinkedEntitiesProps) {
  const { entities } = useHomeAssistant();
  const entityById = useRegistryStore((s) => s.entityById);

  const [expanded, setExpanded] = useState(true);

  // Group entities by category
  const groupedEntities = useMemo(() => {
    const primary: Array<{ entity: HassEntity; registry?: EntityRegistryEntry }> = [];
    const config: Array<{ entity: HassEntity; registry?: EntityRegistryEntry }> = [];
    const diagnostic: Array<{ entity: HassEntity; registry?: EntityRegistryEntry }> = [];

    entityIds.forEach((id) => {
      const entity = entities[id];
      const registry = entityById.get(id);

      if (!entity) return;

      const item = { entity, registry };
      const category = registry?.entity_category;

      if (category === "config") {
        config.push(item);
      } else if (category === "diagnostic") {
        diagnostic.push(item);
      } else {
        primary.push(item);
      }
    });

    return { primary, config, diagnostic };
  }, [entityIds, entities, entityById]);

  const totalCount = entityIds.length;

  return (
    <div className={cn("rounded-[20px] bg-white/50 dark:bg-slate-800/50 overflow-hidden", className)}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
      >
        <span className="text-sm font-medium text-text-primary">
          Entities ({totalCount})
        </span>
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-text-secondary" />
        ) : (
          <ChevronRight className="w-4 h-4 text-text-secondary" />
        )}
      </button>

      {/* Content */}
      {expanded && (
        <div>
          {/* Primary Entities */}
          {groupedEntities.primary.length > 0 && (
            <EntityGroup
              title="Controls"
              icon={<Power className="w-3 h-3" />}
              entities={groupedEntities.primary}
              onSelect={onSelectEntity}
            />
          )}

          {/* Config Entities */}
          {groupedEntities.config.length > 0 && (
            <EntityGroup
              title="Configuration"
              icon={<Settings className="w-3 h-3" />}
              entities={groupedEntities.config}
              onSelect={onSelectEntity}
              collapsed
            />
          )}

          {/* Diagnostic Entities */}
          {groupedEntities.diagnostic.length > 0 && (
            <EntityGroup
              title="Diagnostic"
              icon={<Stethoscope className="w-3 h-3" />}
              entities={groupedEntities.diagnostic}
              onSelect={onSelectEntity}
              collapsed
            />
          )}

          {totalCount === 0 && (
            <div className="p-4 text-center text-sm text-text-secondary">
              No entities
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface EntityGroupProps {
  title: string;
  icon: React.ReactNode;
  entities: Array<{ entity: HassEntity; registry?: EntityRegistryEntry }>;
  onSelect: (entityId: string) => void;
  collapsed?: boolean;
}

function EntityGroup({ title, icon, entities, onSelect, collapsed = false }: EntityGroupProps) {
  const [isExpanded, setIsExpanded] = useState(!collapsed);

  return (
    <div className="last:pb-0">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-2 p-2 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors text-xs text-text-secondary"
      >
        {icon}
        <span>{title}</span>
        <span className="text-text-secondary/50">({entities.length})</span>
        {isExpanded ? (
          <ChevronDown className="w-3 h-3 ml-auto" />
        ) : (
          <ChevronRight className="w-3 h-3 ml-auto" />
        )}
      </button>

      {isExpanded && (
        <div className="px-2 pb-2 space-y-1">
          {entities.map(({ entity, registry }) => (
            <EntityRow
              key={entity.entity_id}
              entity={entity}
              registry={registry}
              onSelect={() => onSelect(entity.entity_id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface EntityRowProps {
  entity: HassEntity;
  registry?: EntityRegistryEntry;
  onSelect: () => void;
}

function EntityRow({ entity, registry, onSelect }: EntityRowProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const domain = entity.entity_id.split(".")[0];
  const friendlyName = entity.attributes.friendly_name || entity.entity_id.split(".")[1];
  const isOn = entity.state === "on";
  const isToggleable = ["light", "switch", "fan", "input_boolean"].includes(domain);
  const isDisabled = registry?.disabled_by !== null;
  const isHidden = registry?.hidden_by !== null;

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isToggleable) return;

    setIsUpdating(true);
    try {
      await callService(domain, "toggle", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const stateDisplay = getStateDisplay(entity);

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      className={cn(
        "w-full flex items-center gap-2 p-2 rounded-lg hover:bg-bg-secondary transition-colors text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent",
        isUpdating && "opacity-70",
        (isDisabled || isHidden) && "opacity-50"
      )}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <EntityIcon entity={entity} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary truncate">{friendlyName}</p>
        <p className="text-xs text-text-secondary">{stateDisplay}</p>
      </div>

      {isToggleable && (
        <button
          onClick={handleToggle}
          disabled={isUpdating}
          className={cn(
            "p-1.5 rounded-full transition-colors",
            isOn
              ? "bg-accent text-white hover:bg-accent/80"
              : "bg-bg-secondary text-text-secondary hover:bg-bg-secondary/80"
          )}
        >
          <Power className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}

function getStateDisplay(entity: HassEntity): string {
  const domain = entity.entity_id.split(".")[0];
  const state = entity.state;
  const attrs = entity.attributes;

  if (state === "unavailable") return "Unavailable";
  if (state === "unknown") return "Unknown";

  switch (domain) {
    case "sensor":
      const unit = attrs.unit_of_measurement || "";
      return `${state}${unit ? ` ${unit}` : ""}`;
    case "binary_sensor":
      return state === "on" ? "Detected" : "Clear";
    default:
      return state.charAt(0).toUpperCase() + state.slice(1);
  }
}

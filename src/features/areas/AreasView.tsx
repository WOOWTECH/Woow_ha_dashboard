"use client";

import React, { useState, memo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useAreasWithCounts, useEntitiesByArea } from "@/hooks/useRegistry";
import { useSidebar } from "@/context/SidebarContext";
import { EntityCard } from "@/components/entities";
import { EntityDetailModal } from "@/components/entities";
import type { HassEntity } from "@/types/ha";
import { Home, ChevronRight } from "lucide-react";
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

  const area = areas.find((a) => a.area_id === areaId);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          {area?.name || "Unknown Area"}
        </h1>
        <p className="text-text-secondary mt-1">
          {areaEntities.length} entities
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="popLayout">
          {areaEntities.map((entity) => (
            <EntityCard
              key={entity.entity_id}
              entity={entity}
              onClick={() => onSelectEntity(entity)}
            />
          ))}
        </AnimatePresence>
      </div>

      {areaEntities.length === 0 && (
        <div className="text-center py-12 text-text-secondary">
          <Home className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No entities in this area</p>
        </div>
      )}

      <EntityDetailModal
        entity={selectedEntity}
        isOpen={!!selectedEntity}
        onClose={onCloseModal}
      />
    </div>
  );
}

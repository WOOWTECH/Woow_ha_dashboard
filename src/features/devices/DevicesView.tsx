"use client";

import React, { useState, useMemo, memo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useEntitiesByDevice } from "@/hooks/useRegistry";
import { useSidebar } from "@/context/SidebarContext";
import { useFilterState } from "@/hooks/useFilterState";
import { EntityCard } from "@/components/entities";
import { EntityDetailModal } from "@/components/entities";
import { SimpleFilterBar, type SelectorOption } from "@/components/filtering";
import type { HassEntity, DeviceRegistryEntry } from "@/types/ha";
import { Cpu, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getDeviceDisplayName } from "@/lib/ha/registry";
import { EntityLabels } from "@/components/labels";

export function DevicesView() {
  const { entities, devices, areas } = useHomeAssistant();
  const { activeItemId } = useSidebar();
  const [selectedEntity, setSelectedEntity] = useState<HassEntity | null>(null);

  // Filter state
  const { filters, setSearch, setAreas, clearAll } = useFilterState();

  // Filter devices by search and area - must be before conditional return
  const filteredDevices = useMemo(() => {
    let result = devices;

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter((device) => {
        const name = getDeviceDisplayName(device);
        const manufacturer = device.manufacturer || "";
        const model = device.model || "";
        return (
          name.toLowerCase().includes(searchLower) ||
          manufacturer.toLowerCase().includes(searchLower) ||
          model.toLowerCase().includes(searchLower)
        );
      });
    }

    // Area filter
    if (filters.areas.length > 0) {
      result = result.filter((device) => {
        if (filters.areas.includes("none")) {
          if (!device.area_id) return true;
        }
        return device.area_id && filters.areas.includes(device.area_id);
      });
    }

    return result;
  }, [devices, filters.search, filters.areas]);

  // Area options for filter - must be before conditional return
  const areaOptions: SelectorOption[] = useMemo(() => {
    const opts: SelectorOption[] = areas.map((area) => ({
      value: area.area_id,
      label: area.name,
    }));
    opts.unshift({ value: "none", label: "No Area" });
    return opts;
  }, [areas]);

  // If a device is selected, show its entities
  if (activeItemId) {
    return (
      <DeviceDetailView
        deviceId={activeItemId}
        onSelectEntity={setSelectedEntity}
        selectedEntity={selectedEntity}
        onCloseModal={() => setSelectedEntity(null)}
      />
    );
  }

  // Show all devices
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-text-primary">Devices</h1>
      </div>

      {/* Filter Bar */}
      <SimpleFilterBar
        search={filters.search}
        onSearchChange={setSearch}
        areas={filters.areas}
        onAreasChange={setAreas}
        onClearAll={clearAll}
        areaOptions={areaOptions}
        filteredCount={filteredDevices.length}
        totalCount={devices.length}
        searchPlaceholder="Search devices..."
      />

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredDevices.map((device) => (
              <DeviceCard key={device.id} device={device} areas={areas} />
            ))}
          </AnimatePresence>
        </div>

        {filteredDevices.length === 0 && (
          <div className="text-center py-12 text-text-secondary">
            <Cpu className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>
              {devices.length === 0
                ? "No devices registered"
                : "No devices match your filters"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface DeviceCardProps {
  device: DeviceRegistryEntry;
  areas: { area_id: string; name: string }[];
}

const DeviceCard = memo(function DeviceCard({ device, areas }: DeviceCardProps) {
  const { setActiveItem } = useSidebar();
  const deviceEntities = useEntitiesByDevice(device.id);

  const areaName = device.area_id
    ? areas.find((a) => a.area_id === device.area_id)?.name
    : null;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={() => setActiveItem("devices", device.id)}
      className="p-4 rounded-xl bg-bg-card border border-border hover:border-accent/50
                 transition-colors text-left group"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-text-primary truncate">
            {getDeviceDisplayName(device)}
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            {deviceEntities.length} entities
            {areaName && ` · ${areaName}`}
          </p>
          {device.manufacturer && (
            <p className="text-xs text-text-secondary mt-1 truncate">
              {device.manufacturer}
              {device.model && ` ${device.model}`}
            </p>
          )}
          {device.labels && device.labels.length > 0 && (
            <div className="mt-2" onClick={(e) => e.stopPropagation()}>
              <EntityLabels labelIds={device.labels} />
            </div>
          )}
        </div>
        <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-accent transition-colors flex-shrink-0" />
      </div>
    </motion.button>
  );
});

interface DeviceDetailViewProps {
  deviceId: string;
  onSelectEntity: (entity: HassEntity) => void;
  selectedEntity: HassEntity | null;
  onCloseModal: () => void;
}

function DeviceDetailView({
  deviceId,
  onSelectEntity,
  selectedEntity,
  onCloseModal,
}: DeviceDetailViewProps) {
  const { devices, areas } = useHomeAssistant();
  const deviceEntities = useEntitiesByDevice(deviceId);

  const device = devices.find((d) => d.id === deviceId);

  const areaName = device?.area_id
    ? areas.find((a) => a.area_id === device.area_id)?.name
    : null;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          {device ? getDeviceDisplayName(device) : "Unknown Device"}
        </h1>
        <div className="text-text-secondary mt-1 space-y-1">
          <p>{deviceEntities.length} entities</p>
          {areaName && <p>Area: {areaName}</p>}
          {device?.manufacturer && (
            <p>
              {device.manufacturer}
              {device.model && ` · ${device.model}`}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="popLayout">
          {deviceEntities.map((entity) => (
            <EntityCard
              key={entity.entity_id}
              entity={entity}
              onClick={() => onSelectEntity(entity)}
            />
          ))}
        </AnimatePresence>
      </div>

      {deviceEntities.length === 0 && (
        <div className="text-center py-12 text-text-secondary">
          <Cpu className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No entities for this device</p>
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

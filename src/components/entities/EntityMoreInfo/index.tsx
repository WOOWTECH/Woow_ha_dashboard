"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { HassEntity } from "@/types/ha";
import type { Connection } from "home-assistant-js-websocket";
import { useRegistryStore, useUIStore } from "@/stores";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { EntityHeader } from "./EntityHeader";
import { AttributesPanel } from "./AttributesPanel";
import { EntitySettings } from "./EntitySettings";
import { HistoryChart } from "@/components/history";
import { DomainControls } from "./DomainControls";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface EntityMoreInfoProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EntityMoreInfo({ isOpen, onClose }: EntityMoreInfoProps) {
  const { entities, connection, areas } = useHomeAssistant();
  const selectedEntityId = useUIStore((s) => s.selectedEntityId);
  const openDeviceModal = useUIStore((s) => s.openDeviceModal);
  const entityRegistry = useRegistryStore((s) =>
    selectedEntityId ? s.entityById.get(selectedEntityId) : undefined
  );

  const entity = selectedEntityId ? entities[selectedEntityId] : null;

  if (!entity) {
    return null;
  }

  const handleOpenDevice = (deviceId: string) => {
    onClose();
    setTimeout(() => openDeviceModal(deviceId), 100);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2
                       md:w-full md:max-w-lg md:max-h-[90vh] overflow-hidden
                       bg-bg-card rounded-2xl shadow-xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 border-b border-border">
              <EntityHeader entity={entity} registryEntry={entityRegistry} />
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Domain Controls */}
              <DomainControls entity={entity} />

              {/* History Chart */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-text-primary">History</h3>
                <HistoryChart
                  entityId={entity.entity_id}
                  connection={connection}
                  height={150}
                  showAxis={true}
                  showStats={true}
                  unit={entity.attributes.unit_of_measurement as string | undefined}
                />
              </div>

              {/* Attributes */}
              <AttributesPanel entity={entity} />

              {/* Settings */}
              <EntitySettings
                entityId={entity.entity_id}
                registryEntry={entityRegistry}
                connection={connection}
                areas={areas}
                onOpenDevice={handleOpenDevice}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Re-export components
export { EntityHeader } from "./EntityHeader";
export { AttributesPanel } from "./AttributesPanel";
export { EntitySettings } from "./EntitySettings";

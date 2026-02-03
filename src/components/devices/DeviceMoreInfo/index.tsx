"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRegistryStore, useUIStore } from "@/stores";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { DeviceHeader } from "./DeviceHeader";
import { DeviceInfo } from "./DeviceInfo";
import { LinkedEntities } from "./LinkedEntities";
import { DeviceSettings } from "./DeviceSettings";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

// Stable empty array to prevent infinite re-renders in selectors
const EMPTY_ENTITY_IDS: string[] = [];

interface DeviceMoreInfoProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DeviceMoreInfo({ isOpen, onClose }: DeviceMoreInfoProps) {
  const { connection, areas } = useHomeAssistant();
  const selectedDeviceId = useUIStore((s) => s.selectedDeviceId);
  const openEntityModal = useUIStore((s) => s.openEntityModal);

  const device = useRegistryStore((s) =>
    selectedDeviceId ? s.deviceById.get(selectedDeviceId) : undefined
  );
  const area = useRegistryStore((s) =>
    device?.area_id ? s.areaById.get(device.area_id) : undefined
  );
  const entityIds = useRegistryStore((s) =>
    selectedDeviceId ? s.entitiesByDevice.get(selectedDeviceId) ?? EMPTY_ENTITY_IDS : EMPTY_ENTITY_IDS
  );

  if (!device) {
    return null;
  }

  const handleSelectEntity = (entityId: string) => {
    onClose();
    setTimeout(() => openEntityModal(entityId), 100);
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
                       bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-transparent rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <DeviceHeader
                device={device}
                area={area}
                entityCount={entityIds.length}
              />
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Device Info */}
              <DeviceInfo device={device} />

              {/* Linked Entities */}
              <LinkedEntities
                entityIds={entityIds}
                onSelectEntity={handleSelectEntity}
              />

              {/* Settings */}
              <DeviceSettings
                device={device}
                connection={connection}
                areas={areas}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Re-export components
export { DeviceHeader } from "./DeviceHeader";
export { DeviceInfo } from "./DeviceInfo";
export { LinkedEntities } from "./LinkedEntities";
export { DeviceSettings } from "./DeviceSettings";

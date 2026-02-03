"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { HassEntity } from "@/types/ha";
import type { Connection } from "home-assistant-js-websocket";
import { useRegistryStore, useUIStore } from "@/stores";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { EntityHeader } from "./EntityHeader";
import { AttributesPanel } from "./AttributesPanel";
import { EntitySettings } from "./EntitySettings";
import { DomainControls } from "./DomainControls";
import { HistoryTab } from "./HistoryTab";
import { X, Sliders, Clock, List, Settings } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface EntityMoreInfoProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabId = "controls" | "history" | "attributes" | "settings";

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const TABS: Tab[] = [
  { id: "controls", label: "Controls", icon: <Sliders className="w-4 h-4" /> },
  { id: "history", label: "History", icon: <Clock className="w-4 h-4" /> },
  { id: "attributes", label: "Attributes", icon: <List className="w-4 h-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
];

export function EntityMoreInfo({ isOpen, onClose }: EntityMoreInfoProps) {
  const { entities, connection, areas } = useHomeAssistant();
  const selectedEntityId = useUIStore((s) => s.selectedEntityId);
  const openDeviceModal = useUIStore((s) => s.openDeviceModal);
  const entityRegistry = useRegistryStore((s) =>
    selectedEntityId ? s.entityById.get(selectedEntityId) : undefined
  );

  const [activeTab, setActiveTab] = useState<TabId>("controls");
  const [historyLoaded, setHistoryLoaded] = useState(false);

  const entity = selectedEntityId ? entities[selectedEntityId] : null;

  // Reset tab when modal closes or entity changes
  React.useEffect(() => {
    if (!isOpen) {
      setActiveTab("controls");
      setHistoryLoaded(false);
    }
  }, [isOpen, selectedEntityId]);

  // Lazy load history when tab is activated
  React.useEffect(() => {
    if (activeTab === "history" && !historyLoaded) {
      setHistoryLoaded(true);
    }
  }, [activeTab, historyLoaded]);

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
                       bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-transparent rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <EntityHeader entity={entity} registryEntry={entityRegistry} />
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            {/* Tab Bar */}
            <div className="flex bg-black/[0.04] dark:bg-white/[0.04] px-2">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors relative",
                    activeTab === tab.id
                      ? "text-accent"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  {activeTab === "controls" && (
                    <DomainControls entity={entity} />
                  )}

                  {activeTab === "history" && historyLoaded && (
                    <HistoryTab entity={entity} connection={connection} />
                  )}

                  {activeTab === "attributes" && (
                    <AttributesPanel entity={entity} />
                  )}

                  {activeTab === "settings" && (
                    <EntitySettings
                      entityId={entity.entity_id}
                      registryEntry={entityRegistry}
                      connection={connection}
                      areas={areas}
                      onOpenDevice={handleOpenDevice}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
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
export { HistoryTab } from "./HistoryTab";

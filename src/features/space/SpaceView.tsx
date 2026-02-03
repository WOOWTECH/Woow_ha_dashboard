"use client";

import React from "react";
import { useSidebar, type SpaceTab } from "@/context/SidebarContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useDomainCounts } from "@/hooks/useRegistry";
import { useRegistryStore } from "@/stores/registryStore";
import { Tabs } from "@/components/ui/Tabs";
import { SpaceOverview } from "./SpaceOverview";
import { AreasView } from "@/features/areas/AreasView";
import { DevicesView } from "@/features/devices/DevicesView";
import { EntitiesView } from "@/features/entities/EntitiesView";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiSofa, mdiDevices, mdiFormatListBulletedType, mdiLabel, mdiHistory, mdiPulse, mdiArrowLeft } from "@mdi/js";
import { LabelsView } from "@/features/labels/LabelsView";
import { HistoryView } from "@/features/history/HistoryView";
import { ActivityView } from "@/features/activity/ActivityView";

const SPACE_TABS: { id: SpaceTab; label: string; icon: React.ReactNode }[] = [
  { id: "areas", label: "Areas", icon: <MdiIcon path={mdiSofa} size={16} /> },
  { id: "devices", label: "Devices", icon: <MdiIcon path={mdiDevices} size={16} /> },
  { id: "entities", label: "Entities", icon: <MdiIcon path={mdiFormatListBulletedType} size={16} /> },
  { id: "labels", label: "Labels", icon: <MdiIcon path={mdiLabel} size={16} /> },
  { id: "history", label: "History", icon: <MdiIcon path={mdiHistory} size={16} /> },
  { id: "activity", label: "Activity", icon: <MdiIcon path={mdiPulse} size={16} /> },
];

export function SpaceView() {
  const { activeTab, showOverview, setActiveTab, setShowOverview } = useSidebar();
  const { areas, devices } = useHomeAssistant();
  const domainCounts = useDomainCounts();
  const labels = useRegistryStore((state) => state.labels);

  const totalEntities = Object.values(domainCounts).reduce((a, b) => a + b, 0);

  if (showOverview) {
    return <SpaceOverview />;
  }

  const currentTab = (activeTab as SpaceTab) || "areas";

  const tabsWithCounts = SPACE_TABS.map((tab) => ({
    ...tab,
    count:
      tab.id === "areas"
        ? areas.length
        : tab.id === "devices"
        ? devices.length
        : tab.id === "labels"
        ? labels.length
        : tab.id === "entities"
        ? totalEntities
        : undefined,
  }));

  return (
    <div className="flex flex-col h-full">
      {/* Header with tabs */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <Tabs
            tabs={tabsWithCounts}
            activeTab={currentTab}
            onTabChange={(id) => setActiveTab(id as SpaceTab)}
          />
          <button
            onClick={() => setShowOverview(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary
                       hover:bg-bg-secondary hover:text-text-primary transition-colors"
          >
            <MdiIcon path={mdiArrowLeft} size={16} />
            Overview
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {currentTab === "areas" && <AreasView />}
        {currentTab === "devices" && <DevicesView />}
        {currentTab === "entities" && <EntitiesView />}
        {currentTab === "labels" && <LabelsView />}
        {currentTab === "history" && <HistoryView />}
        {currentTab === "activity" && <ActivityView />}
      </div>
    </div>
  );
}

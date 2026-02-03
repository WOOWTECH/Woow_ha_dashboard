"use client";

import React from "react";
import { useSidebar, type ControlTab } from "@/context/SidebarContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Tabs } from "@/components/ui/Tabs";
import { ControlOverview } from "./ControlOverview";
import { ActivatablesView } from "@/features/activatables/ActivatablesView";
import { BlueprintList } from "@/features/blueprints/components";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiRobot, mdiScriptText, mdiPalette, mdiArrowLeft, mdiBookOpenPageVariant } from "@mdi/js";

const CONTROL_TABS: { id: ControlTab; label: string; icon: React.ReactNode }[] = [
  { id: "automations", label: "Automations", icon: <MdiIcon path={mdiRobot} size={16} /> },
  { id: "scripts", label: "Scripts", icon: <MdiIcon path={mdiScriptText} size={16} /> },
  { id: "scenes", label: "Scenes", icon: <MdiIcon path={mdiPalette} size={16} /> },
  { id: "blueprints", label: "Blueprints", icon: <MdiIcon path={mdiBookOpenPageVariant} size={16} /> },
];

export function ControlView() {
  const { activeTab, showOverview, setActiveTab, setShowOverview } = useSidebar();
  const { automations, scripts, scenes } = useHomeAssistant();

  if (showOverview) {
    return <ControlOverview />;
  }

  const currentTab = (activeTab as ControlTab) || "automations";

  const tabsWithCounts = CONTROL_TABS.map((tab) => ({
    ...tab,
    count:
      tab.id === "automations"
        ? automations.length
        : tab.id === "scripts"
        ? scripts.length
        : tab.id === "scenes"
        ? scenes.length
        : undefined, // Blueprints don't have a count from HA state
  }));

  return (
    <div className="flex flex-col h-full">
      {/* Header with tabs */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <Tabs
            tabs={tabsWithCounts}
            activeTab={currentTab}
            onTabChange={(id) => setActiveTab(id as ControlTab)}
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
        {currentTab === "automations" && <ActivatablesView type="automations" />}
        {currentTab === "scripts" && <ActivatablesView type="scripts" />}
        {currentTab === "scenes" && <ActivatablesView type="scenes" />}
        {currentTab === "blueprints" && <BlueprintList embedded />}
      </div>
    </div>
  );
}

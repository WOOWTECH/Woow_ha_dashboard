"use client";

import React from "react";
import { useSidebar, type SpaceTab } from "@/context/SidebarContext";
import { Tabs } from "@/components/ui/Tabs";
import { TimelineOverview } from "./TimelineOverview";
import { HistoryView } from "@/features/history/HistoryView";
import { ActivityView } from "@/features/activity/ActivityView";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiHistory, mdiPulse, mdiArrowLeft } from "@mdi/js";

const TIMELINE_TABS: { id: SpaceTab; label: string; icon: React.ReactNode }[] = [
  { id: "history", label: "History", icon: <MdiIcon path={mdiHistory} size={16} /> },
  { id: "activity", label: "Activity", icon: <MdiIcon path={mdiPulse} size={16} /> },
];

export function TimelineView() {
  const { activeTab, showOverview, setActiveTab, setShowOverview } = useSidebar();

  if (showOverview) {
    return <TimelineOverview />;
  }

  const currentTab = (activeTab as SpaceTab) || "history";

  return (
    <div className="flex flex-col h-full">
      {/* Header with tabs */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <Tabs
            tabs={TIMELINE_TABS}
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
        {currentTab === "history" && <HistoryView />}
        {currentTab === "activity" && <ActivityView />}
      </div>
    </div>
  );
}

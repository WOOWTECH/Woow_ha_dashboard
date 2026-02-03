"use client";

import React from "react";
import { useSidebar, type PlannerTab } from "@/context/SidebarContext";
import { Tabs } from "@/components/ui/Tabs";
import { PlannerOverview } from "./PlannerOverview";
import { CalendarView } from "@/features/calendar/CalendarView";
import { TodoView } from "@/features/todo/TodoView";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiCalendar, mdiClipboardList, mdiArrowLeft } from "@mdi/js";

const PLANNER_TABS: { id: PlannerTab; label: string; icon: React.ReactNode }[] = [
  { id: "calendar", label: "Calendar", icon: <MdiIcon path={mdiCalendar} size={16} /> },
  { id: "todo", label: "To-Do", icon: <MdiIcon path={mdiClipboardList} size={16} /> },
];

export function PlannerView() {
  const { activeTab, showOverview, setActiveTab, setShowOverview } = useSidebar();

  if (showOverview) {
    return <PlannerOverview />;
  }

  const currentTab = (activeTab as PlannerTab) || "calendar";

  return (
    <div className="flex flex-col h-full">
      {/* Header with tabs */}
      <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <Tabs
            tabs={PLANNER_TABS}
            activeTab={currentTab}
            onTabChange={(id) => setActiveTab(id as PlannerTab)}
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
        {currentTab === "calendar" && <CalendarView />}
        {currentTab === "todo" && <TodoView />}
      </div>
    </div>
  );
}

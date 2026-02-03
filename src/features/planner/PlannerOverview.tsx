"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";
import { StatCard } from "@/components/ui/StatCard";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiCalendar, mdiClipboardList } from "@mdi/js";

export function PlannerOverview() {
  const { navigateToTab } = useSidebar();

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Planner</h1>
        <p className="text-text-secondary mt-1">
          Manage your calendar and to-do items
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <StatCard
          icon={<MdiIcon path={mdiCalendar} size={32} />}
          title="Calendar"
          count={0}
          subtitle="Upcoming events"
          onClick={() => navigateToTab("planner", "calendar")}
        />
        <StatCard
          icon={<MdiIcon path={mdiClipboardList} size={32} />}
          title="To-Do"
          count={0}
          subtitle="Pending tasks"
          onClick={() => navigateToTab("planner", "todo")}
        />
      </div>
    </div>
  );
}

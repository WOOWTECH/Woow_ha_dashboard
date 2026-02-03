"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { StatCard } from "@/components/ui/StatCard";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiHistory, mdiPulse } from "@mdi/js";

export function TimelineOverview() {
  const { navigateToTab } = useSidebar();
  const { entities } = useHomeAssistant();

  // Calculate active entities (entities that are 'on' or have numeric state)
  const activeEntities = Object.values(entities).filter((e) => {
    if (e.state === "on") return true;
    if (e.state === "playing") return true;
    if (e.state === "home") return true;
    return false;
  }).length;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Timeline</h1>
        <p className="text-text-secondary mt-1">
          View history and current activity
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <StatCard
          icon={<MdiIcon path={mdiHistory} size={32} />}
          title="History"
          count={0}
          subtitle="Recent events"
          onClick={() => navigateToTab("space", "history")}
        />
        <StatCard
          icon={<MdiIcon path={mdiPulse} size={32} />}
          title="Activity"
          count={activeEntities}
          subtitle="Active now"
          onClick={() => navigateToTab("space", "activity")}
        />
      </div>
    </div>
  );
}

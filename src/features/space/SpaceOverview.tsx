"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useDomainCounts, useAreasWithCounts } from "@/hooks/useRegistry";
import { StatCard } from "@/components/ui/StatCard";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiSofa, mdiDevices, mdiFormatListBulletedType, mdiLabel, mdiHistory, mdiPulse } from "@mdi/js";
import { useRegistryStore, useLabelUsageCounts } from "@/stores/registryStore";

export function SpaceOverview() {
  const { navigateToTab } = useSidebar();
  const { areas, devices, entities } = useHomeAssistant();
  const domainCounts = useDomainCounts();
  const areasWithCounts = useAreasWithCounts();
  const labels = useRegistryStore((state) => state.labels);
  const labelUsageCounts = useLabelUsageCounts();

  // Calculate stats
  const totalEntities = Object.keys(entities).length;
  const offlineDevices = devices.filter(
    (d) => d.disabled_by !== null
  ).length;
  const unavailableEntities = Object.values(entities).filter(
    (e) => e.state === "unavailable"
  ).length;

  // Count floors (areas with floor_id or unique floor count)
  const floors = new Set(areasWithCounts.map((a) => a.floor_id).filter(Boolean));
  const floorCount = floors.size || 1;

  // Calculate total items with labels
  const totalLabeledItems = Object.values(labelUsageCounts).reduce(
    (sum, counts) => sum + counts.total,
    0
  );

  // Calculate active entities for Activity card
  const activeEntities = Object.values(entities).filter((e) => {
    if (e.state === "on") return true;
    if (e.state === "playing") return true;
    if (e.state === "home") return true;
    return false;
  }).length;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Space</h1>
        <p className="text-text-secondary mt-1">
          Manage your areas, devices, entities, and view activity
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <StatCard
          icon={<MdiIcon path={mdiSofa} size={32} />}
          title="Areas"
          count={areas.length}
          subtitle={`${floorCount} floor${floorCount !== 1 ? "s" : ""}`}
          onClick={() => navigateToTab("space", "areas")}
        />
        <StatCard
          icon={<MdiIcon path={mdiDevices} size={32} />}
          title="Devices"
          count={devices.length}
          subtitle={offlineDevices > 0 ? `${offlineDevices} disabled` : undefined}
          subtitleVariant={offlineDevices > 0 ? "warning" : "default"}
          onClick={() => navigateToTab("space", "devices")}
        />
        <StatCard
          icon={<MdiIcon path={mdiFormatListBulletedType} size={32} />}
          title="Entities"
          count={totalEntities}
          subtitle={unavailableEntities > 0 ? `${unavailableEntities} unavailable` : undefined}
          subtitleVariant={unavailableEntities > 0 ? "error" : "default"}
          onClick={() => navigateToTab("space", "entities")}
        />
        <StatCard
          icon={<MdiIcon path={mdiLabel} size={32} />}
          title="Labels"
          count={labels.length}
          subtitle={totalLabeledItems > 0 ? `${totalLabeledItems} tagged` : undefined}
          onClick={() => navigateToTab("space", "labels")}
        />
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

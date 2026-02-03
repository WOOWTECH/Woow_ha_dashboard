"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useBlueprints } from "@/features/blueprints/hooks/useBlueprints";
import { StatCard } from "@/components/ui/StatCard";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiRobot, mdiScriptText, mdiPalette, mdiBookOpenPageVariant } from "@mdi/js";

export function ControlOverview() {
  const { navigateToTab } = useSidebar();
  const { automations, scripts, scenes } = useHomeAssistant();
  const { automationBlueprints, scriptBlueprints } = useBlueprints();

  // Calculate stats
  const enabledAutomations = automations.filter((a) => a.state === "on").length;
  const disabledAutomations = automations.length - enabledAutomations;
  const totalBlueprints = automationBlueprints.length + scriptBlueprints.length;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Control</h1>
        <p className="text-text-secondary mt-1">
          Manage your automations, scripts, blueprints, and scenes
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <StatCard
          icon={<MdiIcon path={mdiRobot} size={32} />}
          title="Automations"
          count={automations.length}
          subtitle={`${enabledAutomations} enabled`}
          subtitleVariant={disabledAutomations > 0 ? "warning" : "default"}
          onClick={() => navigateToTab("control", "automations")}
        />
        <StatCard
          icon={<MdiIcon path={mdiScriptText} size={32} />}
          title="Scripts"
          count={scripts.length}
          onClick={() => navigateToTab("control", "scripts")}
        />
        <StatCard
          icon={<MdiIcon path={mdiBookOpenPageVariant} size={32} />}
          title="Blueprints"
          count={totalBlueprints}
          subtitle={`${automationBlueprints.length} automation, ${scriptBlueprints.length} script`}
          onClick={() => navigateToTab("control", "blueprints")}
        />
        <StatCard
          icon={<MdiIcon path={mdiPalette} size={32} />}
          title="Scenes"
          count={scenes.length}
          onClick={() => navigateToTab("control", "scenes")}
        />
      </div>
    </div>
  );
}

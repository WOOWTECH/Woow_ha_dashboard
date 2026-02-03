"use client";

import React from "react";
import { useSidebar, SidebarSection } from "@/context/SidebarContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useDomainCounts } from "@/hooks/useRegistry";
import { usePanelPermission } from "@/hooks/usePermission";
import { cn } from "@/lib/utils/cn";
import { ChevronRight } from "lucide-react";
import {
  mdiViewDashboard,
  mdiSofa,
  mdiRobot,
  mdiCalendar,
} from "@mdi/js";
import { MdiIcon } from "@/components/ui/MdiIcon";

const SECTION_CONFIG: Record<
  SidebarSection,
  { iconPath: string; label: string; hasSubItems?: boolean }
> = {
  dashboard: {
    iconPath: mdiViewDashboard,
    label: "Dashboard",
  },
  space: {
    iconPath: mdiSofa,
    label: "Space",
    hasSubItems: true,
  },
  control: {
    iconPath: mdiRobot,
    label: "Control",
    hasSubItems: true,
  },
  planner: {
    iconPath: mdiCalendar,
    label: "Planner",
    hasSubItems: true,
  },
  settings: {
    iconPath: mdiViewDashboard,
    label: "Settings",
  },
};

export function SidebarNav() {
  const { collapsed, activeSection, setActiveSection } = useSidebar();
  const { areas, devices, scenes, scripts, automations } = useHomeAssistant();
  const domainCounts = useDomainCounts();
  const { canAccessPanel } = usePanelPermission();

  // Calculate aggregate counts
  const totalEntities = Object.values(domainCounts).reduce((a, b) => a + b, 0);
  const spaceCount = areas.length + devices.length + totalEntities;
  const controlCount = automations.length + scripts.length + scenes.length;

  return (
    <nav className="space-y-1 px-2">
      {/* Dashboard */}
      {canAccessPanel("dashboard") && (
        <NavItem
          section="dashboard"
          count={0}
          collapsed={collapsed}
          active={activeSection === "dashboard"}
          onClick={() => setActiveSection("dashboard")}
        />
      )}

      {/* Space (Areas, Devices, Entities) */}
      {canAccessPanel("space") && (
        <NavItem
          section="space"
          count={spaceCount}
          collapsed={collapsed}
          active={activeSection === "space"}
          onClick={() => setActiveSection("space")}
        />
      )}

      {/* Control (Automations, Scripts, Scenes) */}
      {canAccessPanel("control") && (
        <NavItem
          section="control"
          count={controlCount}
          collapsed={collapsed}
          active={activeSection === "control"}
          onClick={() => setActiveSection("control")}
        />
      )}

      {/* Planner (Calendar, To-Do) */}
      {canAccessPanel("planner") && (
        <NavItem
          section="planner"
          count={0}
          collapsed={collapsed}
          active={activeSection === "planner"}
          onClick={() => setActiveSection("planner")}
        />
      )}
    </nav>
  );
}

interface NavItemProps {
  section: SidebarSection;
  count: number;
  collapsed: boolean;
  active: boolean;
  onClick: () => void;
}

function NavItem({
  section,
  count,
  collapsed,
  active,
  onClick,
}: NavItemProps) {
  const config = SECTION_CONFIG[section];

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
        active
          ? "bg-accent/10 text-accent"
          : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary",
        collapsed && "justify-center"
      )}
      title={collapsed ? config.label : undefined}
    >
      <MdiIcon path={config.iconPath} size={16} className="shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1 text-left text-sm font-medium">
            {config.label}
          </span>
          {count > 0 && <span className="text-xs opacity-60">{count}</span>}
          {config.hasSubItems && (
            <ChevronRight className="w-4 h-4 opacity-40" />
          )}
        </>
      )}
    </button>
  );
}

"use client";

import React from "react";
import { useSidebar, SidebarSection } from "@/context/SidebarContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useAreasWithCounts, useDomainCounts } from "@/hooks/useRegistry";
import { cn } from "@/lib/utils/cn";
import {
  MapPin,
  Cpu,
  Layers,
  Film,
  FileCode,
  Zap,
  ChevronDown,
  Lightbulb,
  ToggleRight,
  Thermometer,
  Speaker,
  Activity,
  Eye,
  Home,
  Calendar,
  CheckSquare,
  Clock,
} from "lucide-react";

const DOMAIN_ICONS: Record<string, React.ReactNode> = {
  light: <Lightbulb className="w-4 h-4" />,
  switch: <ToggleRight className="w-4 h-4" />,
  climate: <Thermometer className="w-4 h-4" />,
  media_player: <Speaker className="w-4 h-4" />,
  sensor: <Activity className="w-4 h-4" />,
  binary_sensor: <Eye className="w-4 h-4" />,
};

const SECTION_CONFIG: Record<
  SidebarSection,
  { icon: React.ReactNode; label: string }
> = {
  areas: { icon: <MapPin className="w-4 h-4" />, label: "Areas" },
  devices: { icon: <Cpu className="w-4 h-4" />, label: "Devices" },
  entities: { icon: <Layers className="w-4 h-4" />, label: "All Entities" },
  scenes: { icon: <Film className="w-4 h-4" />, label: "Scenes" },
  scripts: { icon: <FileCode className="w-4 h-4" />, label: "Scripts" },
  automations: { icon: <Zap className="w-4 h-4" />, label: "Automations" },
  calendar: { icon: <Calendar className="w-4 h-4" />, label: "Calendar" },
  todo: { icon: <CheckSquare className="w-4 h-4" />, label: "To-Do" },
  history: { icon: <Clock className="w-4 h-4" />, label: "History" },
  activity: { icon: <Activity className="w-4 h-4" />, label: "Activity" },
};

export function SidebarNav() {
  const { collapsed, activeSection, activeItemId, isExpanded, toggleSection, setActiveSection, setActiveItemId } = useSidebar();
  const { areas, devices, scenes, scripts, automations } = useHomeAssistant();
  const areasWithCounts = useAreasWithCounts();
  const domainCounts = useDomainCounts();

  // Sort domains by count
  const sortedDomains = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .filter(([domain]) => !["scene", "script", "automation"].includes(domain));

  return (
    <nav className="space-y-1 px-2">
      {/* Areas Section */}
      <NavSection
        section="areas"
        count={areas.length}
        collapsed={collapsed}
        active={activeSection === "areas"}
        expanded={isExpanded("areas")}
        onToggleExpand={() => toggleSection("areas")}
        onSelect={() => setActiveSection("areas")}
      >
        {areasWithCounts.map((area) => (
          <NavItem
            key={area.area_id}
            label={area.name}
            count={area.entityCount}
            collapsed={collapsed}
            active={activeSection === "areas" && activeItemId === area.area_id}
            onClick={() => {
              setActiveSection("areas");
              setActiveItemId(area.area_id);
            }}
            icon={<Home className="w-4 h-4" />}
          />
        ))}
      </NavSection>

      {/* Devices Section */}
      <NavSection
        section="devices"
        count={devices.length}
        collapsed={collapsed}
        active={activeSection === "devices"}
        expanded={isExpanded("devices")}
        onToggleExpand={() => toggleSection("devices")}
        onSelect={() => setActiveSection("devices")}
      />

      {/* Entities Section */}
      <NavSection
        section="entities"
        count={Object.keys(domainCounts).length}
        collapsed={collapsed}
        active={activeSection === "entities"}
        expanded={isExpanded("entities")}
        onToggleExpand={() => toggleSection("entities")}
        onSelect={() => setActiveSection("entities")}
      >
        {sortedDomains.map(([domain, count]) => (
          <NavItem
            key={domain}
            label={formatDomainLabel(domain)}
            count={count}
            collapsed={collapsed}
            active={activeSection === "entities" && activeItemId === domain}
            onClick={() => {
              setActiveSection("entities");
              setActiveItemId(domain);
            }}
            icon={DOMAIN_ICONS[domain] || <Layers className="w-4 h-4" />}
          />
        ))}
      </NavSection>

      {/* Scenes Section */}
      <NavSection
        section="scenes"
        count={scenes.length}
        collapsed={collapsed}
        active={activeSection === "scenes"}
        expanded={false}
        onToggleExpand={() => {}}
        onSelect={() => setActiveSection("scenes")}
      />

      {/* Scripts Section */}
      <NavSection
        section="scripts"
        count={scripts.length}
        collapsed={collapsed}
        active={activeSection === "scripts"}
        expanded={false}
        onToggleExpand={() => {}}
        onSelect={() => setActiveSection("scripts")}
      />

      {/* Automations Section */}
      <NavSection
        section="automations"
        count={automations.length}
        collapsed={collapsed}
        active={activeSection === "automations"}
        expanded={false}
        onToggleExpand={() => {}}
        onSelect={() => setActiveSection("automations")}
      />

      {/* Calendar Section */}
      <NavSection
        section="calendar"
        count={0}
        collapsed={collapsed}
        active={activeSection === "calendar"}
        expanded={false}
        onToggleExpand={() => {}}
        onSelect={() => setActiveSection("calendar")}
      />

      {/* To-Do Section */}
      <NavSection
        section="todo"
        count={0}
        collapsed={collapsed}
        active={activeSection === "todo"}
        expanded={false}
        onToggleExpand={() => {}}
        onSelect={() => setActiveSection("todo")}
      />

      {/* History Section */}
      <NavSection
        section="history"
        count={0}
        collapsed={collapsed}
        active={activeSection === "history"}
        expanded={false}
        onToggleExpand={() => {}}
        onSelect={() => setActiveSection("history")}
      />

      {/* Activity Section */}
      <NavSection
        section="activity"
        count={0}
        collapsed={collapsed}
        active={activeSection === "activity"}
        expanded={false}
        onToggleExpand={() => {}}
        onSelect={() => setActiveSection("activity")}
      />
    </nav>
  );
}

interface NavSectionProps {
  section: SidebarSection;
  count: number;
  collapsed: boolean;
  active: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelect: () => void;
  children?: React.ReactNode;
}

function NavSection({
  section,
  count,
  collapsed,
  active,
  expanded,
  onToggleExpand,
  onSelect,
  children,
}: NavSectionProps) {
  const config = SECTION_CONFIG[section];
  const hasChildren = React.Children.count(children) > 0;

  return (
    <div>
      <button
        onClick={hasChildren && !collapsed ? onToggleExpand : onSelect}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
          active
            ? "bg-accent/10 text-accent"
            : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary",
          collapsed && "justify-center"
        )}
        title={collapsed ? config.label : undefined}
      >
        {config.icon}
        {!collapsed && (
          <>
            <span className="flex-1 text-left text-sm font-medium">
              {config.label}
            </span>
            <span className="text-xs opacity-60">{count}</span>
            {hasChildren && (
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform",
                  expanded && "rotate-180"
                )}
              />
            )}
          </>
        )}
      </button>

      {/* Children */}
      {!collapsed && expanded && hasChildren && (
        <div className="ml-4 mt-1 space-y-1">{children}</div>
      )}
    </div>
  );
}

interface NavItemProps {
  label: string;
  count?: number;
  collapsed: boolean;
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
}

function NavItem({ label, count, collapsed, active, onClick, icon }: NavItemProps) {
  if (collapsed) return null;

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors",
        active
          ? "bg-accent/10 text-accent"
          : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
      )}
    >
      {icon && <span className="opacity-60">{icon}</span>}
      <span className="flex-1 text-left truncate">{label}</span>
      {count !== undefined && (
        <span className="text-xs opacity-60">{count}</span>
      )}
    </button>
  );
}

function formatDomainLabel(domain: string): string {
  return domain
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

"use client";

import React, { useMemo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import { useSidebar } from "@/context/SidebarContext";
import { AreaIconDisplay } from "@/features/areas/components/AreaIconPicker";
import { cn } from "@/lib/utils/cn";
import {
  LayoutDashboard,
  Lightbulb,
  Thermometer,
  Shield,
  Film,
  Zap,
  ChevronRight,
  Power,
  Activity,
} from "lucide-react";

export function DashboardView() {
  const { entities, status } = useHomeAssistant();
  const areas = useRegistryStore((s) => s.areas);
  const floors = useRegistryStore((s) => s.floors);
  const scenes = useHomeAssistant().scenes;
  const automations = useHomeAssistant().automations;
  const { navigateToTabWithItem } = useSidebar();

  // Calculate stats
  const stats = useMemo(() => {
    const entityList = Object.values(entities);
    const lights = entityList.filter((e) => e.entity_id.startsWith("light."));
    const lightsOn = lights.filter((e) => e.state === "on").length;
    const climates = entityList.filter((e) => e.entity_id.startsWith("climate."));
    const sensors = entityList.filter((e) => e.entity_id.startsWith("sensor."));
    const switches = entityList.filter((e) => e.entity_id.startsWith("switch."));
    const switchesOn = switches.filter((e) => e.state === "on").length;

    return {
      totalEntities: entityList.length,
      lights: lights.length,
      lightsOn,
      climates: climates.length,
      sensors: sensors.length,
      switches: switches.length,
      switchesOn,
      scenes: scenes.length,
      automations: automations.length,
    };
  }, [entities, scenes, automations]);

  // Group areas by floor
  const areasByFloor = useMemo(() => {
    const sortedFloors = [...floors].sort((a, b) => b.level - a.level);
    const grouped: { floor: typeof floors[0] | null; areas: typeof areas }[] = [];

    // Floors with areas
    sortedFloors.forEach((floor) => {
      const floorAreas = areas.filter((a) => a.floor_id === floor.floor_id);
      if (floorAreas.length > 0) {
        grouped.push({ floor, areas: floorAreas });
      }
    });

    // Unassigned areas
    const unassigned = areas.filter((a) => !a.floor_id);
    if (unassigned.length > 0) {
      grouped.push({ floor: null, areas: unassigned });
    }

    return grouped;
  }, [areas, floors]);

  // Get entities by area map from store (stable reference)
  const entitiesByArea = useRegistryStore((state) => state.entitiesByArea);

  // Calculate entity counts for areas using useMemo
  const areaCounts = useMemo(() => {
    const counts: Record<string, { total: number; on: number }> = {};
    areas.forEach((area) => {
      const entityIds = entitiesByArea.get(area.area_id) || [];
      const areaEntities = entityIds
        .map((id) => entities[id])
        .filter(Boolean);

      counts[area.area_id] = {
        total: entityIds.length,
        on: areaEntities.filter((e) => e?.state === "on").length,
      };
    });
    return counts;
  }, [areas, entitiesByArea, entities]);

  const handleAreaClick = (areaId: string) => {
    navigateToTabWithItem("space", "areas", areaId);
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-accent/10">
          <LayoutDashboard className="w-6 h-6 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-secondary">
            {status === "connected" ? "Connected to Home Assistant" : "Connecting..."}
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
        <StatCard
          icon={<Lightbulb className="w-5 h-5" />}
          label="Lights"
          value={`${stats.lightsOn}/${stats.lights}`}
          subtext="on"
          color="yellow"
        />
        <StatCard
          icon={<Power className="w-5 h-5" />}
          label="Switches"
          value={`${stats.switchesOn}/${stats.switches}`}
          subtext="on"
          color="blue"
        />
        <StatCard
          icon={<Thermometer className="w-5 h-5" />}
          label="Climate"
          value={stats.climates.toString()}
          subtext="devices"
          color="orange"
        />
        <StatCard
          icon={<Film className="w-5 h-5" />}
          label="Scenes"
          value={stats.scenes.toString()}
          subtext="available"
          color="purple"
        />
        <StatCard
          icon={<Zap className="w-5 h-5" />}
          label="Automations"
          value={stats.automations.toString()}
          subtext="active"
          color="green"
        />
      </div>

      {/* Areas Section */}
      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-4">Areas</h2>

        {areasByFloor.length === 0 ? (
          <div className="text-center py-12 text-text-secondary rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]">
            <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No areas configured</p>
            <p className="text-sm mt-1">Create areas in Settings to organize your home</p>
          </div>
        ) : (
          <div className="space-y-6">
            {areasByFloor.map(({ floor, areas: floorAreas }) => (
              <div key={floor?.floor_id || "unassigned"}>
                {/* Floor Header */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-medium text-text-secondary">
                    {floor ? floor.name : "Other Areas"}
                  </span>
                  {floor && (
                    <span className="text-xs text-text-tertiary">
                      Level {floor.level}
                    </span>
                  )}
                  <div className="flex-1 h-px bg-border" />
                </div>

                {/* Area Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {floorAreas.map((area) => (
                    <AreaCard
                      key={area.area_id}
                      name={area.name}
                      icon={area.icon}
                      entityCount={areaCounts[area.area_id]?.total || 0}
                      activeCount={areaCounts[area.area_id]?.on || 0}
                      onClick={() => handleAreaClick(area.area_id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] p-4 transition-all duration-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-accent" />
            <h3 className="font-medium text-text-primary">System Status</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Total Entities</span>
              <span className="text-text-primary font-medium">{stats.totalEntities}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Sensors</span>
              <span className="text-text-primary font-medium">{stats.sensors}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Areas</span>
              <span className="text-text-primary font-medium">{areas.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Floors</span>
              <span className="text-text-primary font-medium">{floors.length}</span>
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] p-4 transition-all duration-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-green-500" />
            <h3 className="font-medium text-text-primary">Connection</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Status</span>
              <span className={cn(
                "px-2 py-0.5 rounded-full text-xs font-medium",
                status === "connected"
                  ? "bg-green-500/10 text-green-500"
                  : "bg-yellow-500/10 text-yellow-500"
              )}>
                {status === "connected" ? "Connected" : "Connecting..."}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Protocol</span>
              <span className="text-text-primary font-medium">WebSocket</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
  color: "yellow" | "blue" | "orange" | "purple" | "green";
}

function StatCard({ icon, label, value, subtext, color }: StatCardProps) {
  const colorClasses = {
    yellow: "bg-yellow-500/10 text-yellow-500",
    blue: "bg-blue-500/10 text-blue-500",
    orange: "bg-orange-500/10 text-orange-500",
    purple: "bg-purple-500/10 text-purple-500",
    green: "bg-green-500/10 text-green-500",
  };

  return (
    <div className="rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] p-4 transition-all duration-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]">
      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-3", colorClasses[color])}>
        {icon}
      </div>
      <p className="text-xs text-text-secondary mb-1">{label}</p>
      <p className="text-xl font-bold text-text-primary">{value}</p>
      <p className="text-xs text-text-tertiary">{subtext}</p>
    </div>
  );
}

interface AreaCardProps {
  name: string;
  icon: string | null;
  entityCount: number;
  activeCount: number;
  onClick: () => void;
}

function AreaCard({ name, icon, entityCount, activeCount, onClick }: AreaCardProps) {
  return (
    <button
      onClick={onClick}
      className="rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] p-4 transition-all duration-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)] text-left group cursor-pointer hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20 hover:scale-[1.02] active:scale-[0.98] dark:hover:bg-slate-800/60"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-12 h-12 rounded-lg bg-white/50 dark:bg-slate-800/50 flex items-center justify-center">
          <AreaIconDisplay iconId={icon} size="lg" />
        </div>
        <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
      </div>
      <h3 className="font-medium text-text-primary truncate mb-1">{name}</h3>
      <p className="text-xs text-text-secondary">
        {entityCount} entities
        {activeCount > 0 && (
          <span className="text-accent ml-1">({activeCount} on)</span>
        )}
      </p>
    </button>
  );
}

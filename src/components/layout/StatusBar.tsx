"use client";

import React, { useMemo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Wifi, Layers, Lightbulb, ToggleRight, Thermometer } from "lucide-react";

export function StatusBar() {
  const { entities, status } = useHomeAssistant();

  const stats = useMemo(() => {
    const entityList = Object.values(entities);

    const lights = entityList.filter((e) => e.entity_id.startsWith("light."));
    const lightsOn = lights.filter((e) => e.state === "on").length;

    const switches = entityList.filter((e) => e.entity_id.startsWith("switch."));
    const switchesOn = switches.filter((e) => e.state === "on").length;

    const sensors = entityList.filter(
      (e) =>
        e.entity_id.startsWith("sensor.") ||
        e.entity_id.startsWith("binary_sensor.")
    );

    return {
      total: entityList.length,
      lightsOn,
      lightsTotal: lights.length,
      switchesOn,
      switchesTotal: switches.length,
      sensorsTotal: sensors.length,
    };
  }, [entities]);

  if (status !== "connected") return null;

  return (
    <div className="border-b border-border bg-bg-secondary/50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          <StatItem
            icon={<Wifi className="w-4 h-4 text-green-500" />}
            label="Status"
            value="Connected"
            valueColor="text-green-500"
          />
          <StatItem
            icon={<Layers className="w-4 h-4 text-accent" />}
            label="Entities"
            value={stats.total.toString()}
          />
          <StatItem
            icon={<Lightbulb className="w-4 h-4 text-yellow-500" />}
            label="Lights"
            value={`${stats.lightsOn}/${stats.lightsTotal} on`}
          />
          <StatItem
            icon={<ToggleRight className="w-4 h-4 text-blue-500" />}
            label="Switches"
            value={`${stats.switchesOn}/${stats.switchesTotal} on`}
          />
          <StatItem
            icon={<Thermometer className="w-4 h-4 text-orange-500" />}
            label="Sensors"
            value={stats.sensorsTotal.toString()}
          />
        </div>
      </div>
    </div>
  );
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueColor?: string;
}

function StatItem({ icon, label, value, valueColor = "text-text-primary" }: StatItemProps) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div className="flex items-baseline gap-1.5">
        <span className="text-xs text-text-secondary">{label}:</span>
        <span className={`text-sm font-medium ${valueColor}`}>{value}</span>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Shield, AlertCircle, Home, Tag, Cpu, Grid3X3 } from "lucide-react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import {
  usePermissionStore,
  usePermissionUsers,
  usePermissionEntries,
  usePermissionLoading,
  usePermissionError,
  type ResourceType,
} from "@/stores/permissionStore";
import { useAllEntities } from "@/stores/entityStore";
import { PermissionMatrix } from "./PermissionMatrix";

type TabType = ResourceType | "all";

const TAB_CONFIG: Record<TabType, { label: string; icon: React.ElementType }> = {
  all: { label: "All", icon: Grid3X3 },
  area: { label: "Areas", icon: Home },
  label: { label: "Labels", icon: Tag },
  device: { label: "Devices", icon: Cpu },
  other: { label: "Other", icon: Grid3X3 },
};

export function PermissionManager() {
  const { connection } = useHomeAssistant();
  const allEntities = useAllEntities();

  // Tab state
  const [activeTab, setActiveTab] = useState<TabType>("all");

  // Permission store
  const { loadFromEntities, setConnection, subscribeToChanges } = usePermissionStore();
  const userNames = usePermissionUsers();
  const entries = usePermissionEntries();
  const allResourceNames = usePermissionStore((state) => state.resourceNames);
  const isLoading = usePermissionLoading();
  const error = usePermissionError();

  // Compute type counts (memoized)
  const typeCounts = useMemo(() => {
    const counts: Record<ResourceType | "all", number> = {
      all: 0,
      area: 0,
      label: 0,
      device: 0,
      other: 0,
    };

    const seenResources = new Set<string>();
    entries.forEach((e) => {
      if (!seenResources.has(e.resourceName)) {
        seenResources.add(e.resourceName);
        counts[e.resourceType]++;
        counts.all++;
      }
    });

    return counts;
  }, [entries]);

  // Compute filtered resources (memoized)
  const resourceNames = useMemo(() => {
    if (activeTab === "all") {
      return allResourceNames;
    }

    const filtered = entries
      .filter((e) => e.resourceType === activeTab)
      .map((e) => e.resourceName);
    return Array.from(new Set(filtered)).sort();
  }, [activeTab, entries, allResourceNames]);

  // Set connection when available
  useEffect(() => {
    setConnection(connection ?? null);
  }, [connection, setConnection]);

  // Load permissions from entities
  useEffect(() => {
    if (Object.keys(allEntities).length > 0) {
      loadFromEntities(allEntities);
    }
  }, [allEntities, loadFromEntities]);

  // Subscribe to real-time changes
  useEffect(() => {
    if (!connection) return;

    const unsubscribe = subscribeToChanges(connection);
    return () => unsubscribe();
  }, [connection, subscribeToChanges]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h3 className="text-lg font-medium text-text-primary mb-2">
          Error Loading Permissions
        </h3>
        <p className="text-text-secondary">{error}</p>
      </div>
    );
  }

  // No permissions found at all
  if (userNames.length === 0 || typeCounts.all === 0) {
    return (
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-6 bg-black/[0.02] dark:bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <Shield className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary">
                Permission Manager
              </h1>
              <p className="text-sm text-text-secondary">
                Synced with Home Assistant Permission Manager addon
              </p>
            </div>
          </div>
        </div>

        {/* Empty state */}
        <div className="flex flex-col items-center justify-center flex-1 text-center p-6">
          <Shield className="w-16 h-16 text-text-secondary mb-4" />
          <h3 className="text-lg font-medium text-text-primary mb-2">
            No Permissions Configured
          </h3>
          <p className="text-text-secondary max-w-md">
            No permission entities found. Configure permissions in the Home Assistant
            Permission Manager addon first, then they will appear here.
          </p>
          <p className="text-text-secondary text-sm mt-4">
            Looking for entities with prefix: <code className="bg-bg-secondary px-2 py-1 rounded">select.perm_</code>
          </p>
        </div>
      </div>
    );
  }

  // Available tabs (only show tabs with resources)
  const availableTabs: TabType[] = (["all", "area", "label", "device", "other"] as TabType[]).filter(
    (tab) => tab === "all" || typeCounts[tab] > 0
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 bg-black/[0.02] dark:bg-white/[0.02]">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <Shield className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary">
                Permission Manager
              </h1>
              <p className="text-sm text-text-secondary">
                Synced with Home Assistant Permission Manager addon
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4">
            <div className="text-center px-4 py-2 bg-bg-secondary rounded-lg">
              <div className="text-lg font-bold text-text-primary">
                {userNames.length}
              </div>
              <div className="text-xs text-text-secondary">USERS</div>
            </div>
            <div className="text-center px-4 py-2 bg-bg-secondary rounded-lg">
              <div className="text-lg font-bold text-text-primary">
                {typeCounts.all}
              </div>
              <div className="text-xs text-text-secondary">RESOURCES</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {availableTabs.map((tab) => {
            const config = TAB_CONFIG[tab];
            const Icon = config.icon;
            const count = typeCounts[tab];
            const isActive = activeTab === tab;

            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                  transition-all duration-150
                  ${isActive
                    ? "bg-accent text-white"
                    : "bg-bg-secondary text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{config.label}</span>
                <span className={`
                  px-1.5 py-0.5 rounded text-xs
                  ${isActive ? "bg-white/20" : "bg-bg-tertiary"}
                `}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {resourceNames.length > 0 ? (
          <PermissionMatrix
            userNames={userNames}
            resourceNames={resourceNames}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="text-text-secondary mb-2">
              No {TAB_CONFIG[activeTab].label.toLowerCase()} found
            </div>
            <p className="text-sm text-text-tertiary">
              This resource type has no permission entries configured.
            </p>
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 pt-6 bg-black/[0.02] dark:bg-white/[0.02] -mx-4 px-4 pb-4">
          <div className="flex items-center gap-6 justify-center flex-wrap">
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 rounded-md text-xs font-medium border bg-red-500/20 text-red-500 border-red-500">
                Denied
              </div>
              <span className="text-xs text-text-secondary">0</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 rounded-md text-xs font-medium border bg-blue-500/20 text-blue-500 border-blue-500">
                View
              </div>
              <span className="text-xs text-text-secondary">1</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 rounded-md text-xs font-medium border bg-yellow-500/20 text-yellow-500 border-yellow-500">
                Control
              </div>
              <span className="text-xs text-text-secondary">2</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 rounded-md text-xs font-medium border bg-green-500/20 text-green-500 border-green-500">
                Full
              </div>
              <span className="text-xs text-text-secondary">3</span>
            </div>
          </div>
          <p className="text-center text-xs text-text-secondary mt-3">
            Click to cycle permission level. Changes sync to Home Assistant instantly.
          </p>
        </div>
      </div>
    </div>
  );
}

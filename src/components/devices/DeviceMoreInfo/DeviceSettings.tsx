"use client";

import React, { useState } from "react";
import type { Connection } from "home-assistant-js-websocket";
import type { DeviceRegistryEntry, AreaRegistryEntry } from "@/stores/types";
import { useRegistryStore } from "@/stores";
import { Settings, Edit2, Check, X, ToggleLeft, ToggleRight, MapPin, Tag } from "lucide-react";
import { LabelPicker } from "@/components/labels";
import { cn } from "@/lib/utils/cn";

interface DeviceSettingsProps {
  device: DeviceRegistryEntry;
  connection: Connection | null;
  areas: AreaRegistryEntry[];
  className?: string;
}

export function DeviceSettings({
  device,
  connection,
  areas,
  className,
}: DeviceSettingsProps) {
  const updateDevice = useRegistryStore((s) => s.updateDevice);
  const [expanded, setExpanded] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(device.name_by_user || "");
  const [isUpdating, setIsUpdating] = useState(false);

  const isDisabled = device.disabled_by !== null;

  const handleSaveName = async () => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateDevice(connection, device.id, {
        name_by_user: nameValue || null,
      });
      setEditingName(false);
    } catch (error) {
      console.error("Failed to update device name:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleDisabled = async () => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateDevice(connection, device.id, {
        disabled_by: isDisabled ? null : "user",
      });
    } catch (error) {
      console.error("Failed to toggle device disabled:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAreaChange = async (areaId: string | null) => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateDevice(connection, device.id, {
        area_id: areaId,
      });
    } catch (error) {
      console.error("Failed to update device area:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLabelsChange = async (newLabelIds: string[]) => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateDevice(connection, device.id, {
        labels: newLabelIds,
      });
    } catch (error) {
      console.error("Failed to update device labels:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={cn("rounded-[20px] bg-white/50 dark:bg-slate-800/50 overflow-hidden", className)}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
      >
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-text-secondary" />
          <span className="text-sm font-medium text-text-primary">Settings</span>
        </div>
      </button>

      {/* Content */}
      {expanded && (
        <div className="p-3 space-y-4">
          {/* Custom Name */}
          <div className="space-y-1">
            <label className="text-xs text-text-secondary">Custom Name</label>
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                  placeholder={device.name || "Enter custom name..."}
                  className="flex-1 px-2 py-1 text-sm rounded border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                  disabled={isUpdating}
                />
                <button
                  onClick={handleSaveName}
                  disabled={isUpdating}
                  className="p-1 rounded hover:bg-green-500/20 text-green-500"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setEditingName(false);
                    setNameValue(device.name_by_user || "");
                  }}
                  disabled={isUpdating}
                  className="p-1 rounded hover:bg-red-500/20 text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditingName(true)}
                className="flex items-center gap-2 text-sm text-text-primary hover:text-accent"
              >
                <span>{device.name_by_user || device.name || "Not set"}</span>
                <Edit2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Area */}
          <div className="space-y-1">
            <label className="text-xs text-text-secondary flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Area
            </label>
            <select
              value={device.area_id || ""}
              onChange={(e) => handleAreaChange(e.target.value || null)}
              disabled={isUpdating}
              className="w-full px-2 py-1 text-sm rounded border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
            >
              <option value="">No area</option>
              {areas.map((area) => (
                <option key={area.area_id} value={area.area_id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>

          {/* Labels */}
          <div className="space-y-1">
            <label className="text-xs text-text-secondary flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Labels
            </label>
            <LabelPicker
              labelIds={device.labels || []}
              onChange={handleLabelsChange}
            />
          </div>

          {/* Enable/Disable Toggle */}
          <div className="pt-3 mt-3 bg-black/[0.02] dark:bg-white/[0.02] -mx-3 px-3 pb-3">
            <button
              onClick={handleToggleDisabled}
              disabled={isUpdating}
              className="flex items-center justify-between w-full"
            >
              <span className="text-sm text-text-primary">Enabled</span>
              {isDisabled ? (
                <ToggleLeft className="w-6 h-6 text-text-secondary" />
              ) : (
                <ToggleRight className="w-6 h-6 text-accent" />
              )}
            </button>
            {isDisabled && device.disabled_by && (
              <p className="text-xs text-text-secondary mt-1">
                Disabled by: {device.disabled_by}
              </p>
            )}
          </div>

          {/* Via Device */}
          {device.via_device_id && (
            <div className="pt-3 mt-3 bg-black/[0.03] dark:bg-white/[0.03] -mx-3 px-3 pb-3 text-xs text-text-secondary">
              <p>Connected via another device</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

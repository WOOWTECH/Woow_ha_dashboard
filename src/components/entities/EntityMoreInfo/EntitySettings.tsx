"use client";

import React, { useState } from "react";
import type { Connection } from "home-assistant-js-websocket";
import type { EntityRegistryEntry, AreaRegistryEntry } from "@/stores/types";
import { useRegistryStore } from "@/stores";
import { Settings, Edit2, Check, X, ToggleLeft, ToggleRight, Eye, EyeOff, MapPin, Cpu, Tag } from "lucide-react";
import { LabelPicker } from "@/components/labels";
import { cn } from "@/lib/utils/cn";
import { MdiIconPicker, getIconPath } from "@/components/ui/MdiIconPicker";
import { MdiIcon } from "@/components/ui/MdiIcon";

interface EntitySettingsProps {
  entityId: string;
  registryEntry?: EntityRegistryEntry;
  connection: Connection | null;
  areas: AreaRegistryEntry[];
  onOpenDevice?: (deviceId: string) => void;
  className?: string;
}

export function EntitySettings({
  entityId,
  registryEntry,
  connection,
  areas,
  onOpenDevice,
  className,
}: EntitySettingsProps) {
  const updateEntity = useRegistryStore((s) => s.updateEntity);
  const [expanded, setExpanded] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [editingIcon, setEditingIcon] = useState(false);
  const [nameValue, setNameValue] = useState(registryEntry?.name || "");
  const [iconValue, setIconValue] = useState(registryEntry?.icon || "");
  const [isUpdating, setIsUpdating] = useState(false);

  if (!registryEntry) {
    return null;
  }

  const isDisabled = registryEntry.disabled_by !== null;
  const isHidden = registryEntry.hidden_by !== null;

  const handleSaveName = async () => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateEntity(connection, entityId, {
        name: nameValue || null,
      });
      setEditingName(false);
    } catch (error) {
      console.error("Failed to update entity name:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveIcon = async () => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateEntity(connection, entityId, {
        icon: iconValue || null,
      });
      setEditingIcon(false);
    } catch (error) {
      console.error("Failed to update entity icon:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleDisabled = async () => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateEntity(connection, entityId, {
        disabled_by: isDisabled ? null : "user",
      });
    } catch (error) {
      console.error("Failed to toggle entity disabled:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleHidden = async () => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateEntity(connection, entityId, {
        hidden_by: isHidden ? null : "user",
      });
    } catch (error) {
      console.error("Failed to toggle entity hidden:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAreaChange = async (areaId: string | null) => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateEntity(connection, entityId, {
        area_id: areaId,
      });
    } catch (error) {
      console.error("Failed to update entity area:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLabelsChange = async (newLabelIds: string[]) => {
    if (!connection) return;
    setIsUpdating(true);
    try {
      await updateEntity(connection, entityId, {
        labels: newLabelIds,
      });
    } catch (error) {
      console.error("Failed to update entity labels:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const currentArea = areas.find((a) => a.area_id === registryEntry.area_id);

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
                  placeholder="Enter custom name..."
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
                    setNameValue(registryEntry.name || "");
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
                <span>{registryEntry.name || "Not set"}</span>
                <Edit2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Custom Icon */}
          <div className="space-y-1">
            <label className="text-xs text-text-secondary">Custom Icon</label>
            {editingIcon ? (
              <div className="space-y-2">
                <MdiIconPicker
                  value={iconValue}
                  onChange={(icon) => {
                    setIconValue(icon);
                  }}
                  onClose={() => {
                    setEditingIcon(false);
                    setIconValue(registryEntry.icon || "");
                  }}
                />
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={handleSaveIcon}
                    disabled={isUpdating}
                    className="flex-1 px-3 py-1.5 text-sm rounded bg-accent text-white hover:bg-accent/90 disabled:opacity-50"
                  >
                    {isUpdating ? "Saving..." : "Save Icon"}
                  </button>
                  <button
                    onClick={() => {
                      setEditingIcon(false);
                      setIconValue(registryEntry.icon || "");
                    }}
                    disabled={isUpdating}
                    className="px-3 py-1.5 text-sm rounded border border-transparent shadow-[0_1px_4px_rgba(0,0,0,0.04)] text-text-secondary hover:bg-bg-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setEditingIcon(true)}
                className="flex items-center gap-2 text-sm text-text-primary hover:text-accent"
              >
                {registryEntry.icon ? (
                  <>
                    {getIconPath(registryEntry.icon) && (
                      <MdiIcon path={getIconPath(registryEntry.icon)!} size={16} className="text-accent" />
                    )}
                    <span className="font-mono text-xs">{registryEntry.icon}</span>
                  </>
                ) : (
                  <span>Default</span>
                )}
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
              value={registryEntry.area_id || ""}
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
              labelIds={registryEntry.labels || []}
              onChange={handleLabelsChange}
            />
          </div>

          {/* Device Link */}
          {registryEntry.device_id && onOpenDevice && (
            <div className="space-y-1">
              <label className="text-xs text-text-secondary flex items-center gap-1">
                <Cpu className="w-3 h-3" />
                Device
              </label>
              <button
                onClick={() => onOpenDevice(registryEntry.device_id!)}
                className="text-sm text-accent hover:underline"
              >
                View device details
              </button>
            </div>
          )}

          {/* Toggles */}
          <div className="flex flex-col gap-3 pt-3 mt-3 bg-black/[0.02] dark:bg-white/[0.02] -mx-3 px-3 pb-3">
            {/* Enable/Disable */}
            <button
              onClick={handleToggleDisabled}
              disabled={isUpdating}
              className="flex items-center justify-between"
            >
              <span className="text-sm text-text-primary">Enabled</span>
              {isDisabled ? (
                <ToggleLeft className="w-6 h-6 text-text-secondary" />
              ) : (
                <ToggleRight className="w-6 h-6 text-accent" />
              )}
            </button>

            {/* Show/Hide */}
            <button
              onClick={handleToggleHidden}
              disabled={isUpdating}
              className="flex items-center justify-between"
            >
              <span className="text-sm text-text-primary">Visible</span>
              {isHidden ? (
                <EyeOff className="w-5 h-5 text-text-secondary" />
              ) : (
                <Eye className="w-5 h-5 text-accent" />
              )}
            </button>
          </div>

          {/* Platform Info */}
          <div className="pt-3 mt-3 bg-black/[0.03] dark:bg-white/[0.03] -mx-3 px-3 pb-3 text-xs text-text-secondary">
            <p>Platform: {registryEntry.platform}</p>
            {registryEntry.unique_id && (
              <p className="truncate">Unique ID: {registryEntry.unique_id}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

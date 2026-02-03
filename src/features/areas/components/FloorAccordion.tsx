"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Pencil,
  Trash2,
  Plus,
  Building,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import type { FloorRegistryEntry, AreaRegistryEntry } from "@/stores/types";
import { AreaIconDisplay } from "./AreaIconPicker";
import { AreaManagementCard } from "./AreaManagementCard";

interface FloorAccordionProps {
  floor: FloorRegistryEntry;
  areas: AreaRegistryEntry[];
  isExpanded: boolean;
  onToggle: () => void;
  onEditFloor: (floor: FloorRegistryEntry) => void;
  onEditArea: (area: AreaRegistryEntry) => void;
  onAddArea: (floorId: string) => void;
}

export function FloorAccordion({
  floor,
  areas,
  isExpanded,
  onToggle,
  onEditFloor,
  onEditArea,
  onAddArea,
}: FloorAccordionProps) {
  const { connection } = useHomeAssistant();
  const deleteFloor = useRegistryStore((state) => state.deleteFloor);

  const [showActions, setShowActions] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDeleteFloor = useCallback(async () => {
    if (!connection) return;

    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    if (areas.length > 0) {
      // Don't delete floors with areas
      setConfirmDelete(false);
      return;
    }

    setDeleting(true);
    try {
      await deleteFloor(connection, floor.floor_id);
    } catch (error) {
      console.error("Failed to delete floor:", error);
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  }, [connection, confirmDelete, deleteFloor, floor.floor_id, areas.length]);

  return (
    <div className="rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)] overflow-hidden">
      {/* Floor Header */}
      <div
        className={cn(
          "flex items-center justify-between p-4 cursor-pointer transition-colors",
          "hover:bg-black/[0.04] dark:hover:bg-white/[0.04]",
          isExpanded && "bg-black/[0.02] dark:bg-white/[0.02]"
        )}
        onClick={onToggle}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => {
          setShowActions(false);
          setConfirmDelete(false);
        }}
      >
        <div className="flex items-center gap-3">
          {/* Expand Icon */}
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-text-secondary" />
          </motion.div>

          {/* Floor Icon */}
          <div className="p-2 rounded-lg bg-bg-secondary">
            <AreaIconDisplay iconId={floor.icon} size="md" className="text-text-primary" />
          </div>

          {/* Floor Info */}
          <div>
            <h3 className="font-medium text-text-primary">{floor.name}</h3>
            <p className="text-sm text-text-secondary">
              Level {floor.level} - {areas.length} area{areas.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div
          className={cn(
            "flex items-center gap-1 transition-opacity",
            showActions ? "opacity-100" : "opacity-0"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onAddArea(floor.floor_id)}
            className="p-2 rounded-lg text-text-secondary hover:text-accent
                       hover:bg-accent/10 transition-colors"
            title="Add area to this floor"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onEditFloor(floor)}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary
                       hover:bg-bg-secondary transition-colors"
            title="Edit floor"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleDeleteFloor}
            disabled={deleting || areas.length > 0}
            className={cn(
              "p-2 rounded-lg transition-colors",
              areas.length > 0
                ? "text-text-secondary/50 cursor-not-allowed"
                : confirmDelete
                  ? "bg-red-500/10 text-red-500"
                  : "text-text-secondary hover:text-red-500 hover:bg-red-500/10"
            )}
            title={areas.length > 0 ? "Remove all areas first" : "Delete floor"}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Areas List */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-4 pt-3 space-y-3 bg-bg-primary/50">
              {areas.length > 0 ? (
                <AnimatePresence mode="popLayout">
                  {areas.map((area) => (
                    <AreaManagementCard
                      key={area.area_id}
                      area={area}
                      onEdit={onEditArea}
                    />
                  ))}
                </AnimatePresence>
              ) : (
                <div className="text-center py-8 text-text-secondary">
                  <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No areas in this floor</p>
                  <button
                    type="button"
                    onClick={() => onAddArea(floor.floor_id)}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                               text-sm text-accent hover:bg-accent/10 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add area
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Unassigned areas section
interface UnassignedAreasSectionProps {
  areas: AreaRegistryEntry[];
  isExpanded: boolean;
  onToggle: () => void;
  onEditArea: (area: AreaRegistryEntry) => void;
  onAddArea: () => void;
}

export function UnassignedAreasSection({
  areas,
  isExpanded,
  onToggle,
  onEditArea,
  onAddArea,
}: UnassignedAreasSectionProps) {
  if (areas.length === 0) return null;

  return (
    <div className="rounded-[20px] border-2 border-dashed border-black/10 dark:border-white/10 bg-white/50 dark:bg-slate-900/40 backdrop-blur-md overflow-hidden">
      {/* Header */}
      <div
        className={cn(
          "flex items-center justify-between p-4 cursor-pointer transition-colors",
          "hover:bg-black/[0.03] dark:hover:bg-white/[0.03]",
          isExpanded && "bg-black/[0.02] dark:bg-white/[0.02]"
        )}
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          {/* Expand Icon */}
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-text-secondary" />
          </motion.div>

          {/* Icon */}
          <div className="p-2 rounded-lg bg-bg-secondary/50">
            <Building className="w-5 h-5 text-text-secondary" />
          </div>

          {/* Info */}
          <div>
            <h3 className="font-medium text-text-secondary">No Floor Assigned</h3>
            <p className="text-sm text-text-secondary/70">
              {areas.length} area{areas.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Add Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddArea();
          }}
          className="p-2 rounded-lg text-text-secondary hover:text-accent
                     hover:bg-accent/10 transition-colors"
          title="Add area without floor"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Areas List */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-4 pt-3 space-y-3">
              <AnimatePresence mode="popLayout">
                {areas.map((area) => (
                  <AreaManagementCard
                    key={area.area_id}
                    area={area}
                    onEdit={onEditArea}
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

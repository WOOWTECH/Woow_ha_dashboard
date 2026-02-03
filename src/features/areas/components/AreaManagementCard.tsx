"use client";

import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Pencil, Trash2, MoreVertical, Box, Cpu, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import { useSidebar } from "@/context/SidebarContext";
import type { AreaRegistryEntry } from "@/stores/types";
import { AreaIconDisplay } from "./AreaIconPicker";

interface AreaManagementCardProps {
  area: AreaRegistryEntry;
  onEdit: (area: AreaRegistryEntry) => void;
}

export function AreaManagementCard({ area, onEdit }: AreaManagementCardProps) {
  const { connection } = useHomeAssistant();
  const { navigateToTabWithItem } = useSidebar();
  const deleteArea = useRegistryStore((state) => state.deleteArea);
  const entitiesByArea = useRegistryStore((state) => state.entitiesByArea);
  const devicesByArea = useRegistryStore((state) => state.devicesByArea);

  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const entityCount = entitiesByArea.get(area.area_id)?.length || 0;
  const deviceCount = devicesByArea.get(area.area_id)?.length || 0;

  const handleDelete = useCallback(async () => {
    if (!connection) return;

    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setDeleting(true);
    try {
      await deleteArea(connection, area.area_id);
    } catch (error) {
      console.error("Failed to delete area:", error);
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  }, [connection, confirmDelete, deleteArea, area.area_id]);

  const handleViewEntities = useCallback(() => {
    navigateToTabWithItem("space", "areas", area.area_id);
  }, [navigateToTabWithItem, area.area_id]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative p-4 rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.3)]
                 transition-all"
    >
      {/* Main Content - Clickable */}
      <button
        type="button"
        onClick={handleViewEntities}
        className="w-full text-left"
      >
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="p-2.5 rounded-lg bg-bg-secondary text-text-secondary">
            <AreaIconDisplay iconId={area.icon} size="md" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-text-primary truncate pr-8">
              {area.name}
            </h3>
            <div className="flex items-center gap-3 mt-1 text-sm text-text-secondary">
              <span className="flex items-center gap-1">
                <Box className="w-3.5 h-3.5" />
                {entityCount}
              </span>
              <span className="flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" />
                {deviceCount}
              </span>
            </div>
          </div>

          {/* Arrow */}
          <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-accent transition-colors" />
        </div>
      </button>

      {/* Menu Button */}
      <div className="absolute top-3 right-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
            setConfirmDelete(false);
          }}
          className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary
                     hover:bg-bg-secondary transition-colors opacity-0 group-hover:opacity-100"
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {/* Dropdown Menu */}
        {showMenu && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => {
                setShowMenu(false);
                setConfirmDelete(false);
              }}
            />
            <div className="absolute right-0 top-8 z-20 w-36 py-1 rounded-[12px]
                           border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_4px_16px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(area);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm
                           text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
                disabled={deleting}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-sm",
                  confirmDelete
                    ? "bg-red-500/10 text-red-500"
                    : "text-text-secondary hover:bg-bg-secondary hover:text-red-500"
                )}
              >
                <Trash2 className="w-4 h-4" />
                {confirmDelete ? "Confirm?" : "Delete"}
              </button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

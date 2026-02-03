"use client";

import React, { useState, useMemo } from "react";
import { Plus, MapPin, Search, AlertCircle, Loader2, Pencil, Trash2, Home } from "lucide-react";
import { useRegistryStore } from "@/stores/registryStore";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { AreaModal } from "@/features/areas/components/AreaModal";
import { AreaIconDisplay } from "@/features/areas/components/AreaIconPicker";
import type { AreaRegistryEntry } from "@/stores/types";
import { cn } from "@/lib/utils/cn";

export function AreasSettings() {
  const { connection } = useHomeAssistant();
  const areas = useRegistryStore((s) => s.areas);
  const floors = useRegistryStore((s) => s.floors);
  const deleteArea = useRegistryStore((s) => s.deleteArea);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<AreaRegistryEntry | undefined>();
  const [deleteConfirm, setDeleteConfirm] = useState<AreaRegistryEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Get floor name by ID
  const getFloorName = (floorId: string | null) => {
    if (!floorId) return null;
    const floor = floors.find((f) => f.floor_id === floorId);
    return floor?.name || null;
  };

  // Count entities per area
  const entitiesByArea = useRegistryStore((s) => s.entitiesByArea);

  // Count entities per area
  const entityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    areas.forEach((area) => {
      counts[area.area_id] = entitiesByArea.get(area.area_id)?.length || 0;
    });
    return counts;
  }, [areas, entitiesByArea]);

  const filteredAreas = useMemo(() => {
    let result = [...areas].sort((a, b) => a.name.localeCompare(b.name));

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter((a) =>
        a.name.toLowerCase().includes(searchLower) ||
        a.aliases?.some(alias => alias.toLowerCase().includes(searchLower))
      );
    }

    return result;
  }, [areas, search]);

  const handleEdit = (area: AreaRegistryEntry) => {
    setEditingArea(area);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingArea(undefined);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm || !connection) return;

    setDeleting(true);
    try {
      await deleteArea(connection, deleteConfirm.area_id);
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Failed to delete area:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-text-primary">Areas</h2>
          <span className="text-sm text-text-secondary">({areas.length})</span>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white
                     hover:bg-accent/80 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Area
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search areas..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                     text-text-primary placeholder:text-text-secondary
                     focus:outline-none focus:ring-1 focus:ring-accent/50"
        />
      </div>

      <div className="space-y-2">
        {filteredAreas.length === 0 ? (
          <div className="text-center py-12 text-text-secondary">
            <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>
              {areas.length === 0
                ? "No areas yet. Create your first area to get started."
                : "No areas match your search."}
            </p>
          </div>
        ) : (
          filteredAreas.map((area) => (
            <AreaCard
              key={area.area_id}
              area={area}
              entityCount={entityCounts[area.area_id] || 0}
              floorName={getFloorName(area.floor_id)}
              onEdit={() => handleEdit(area)}
              onDelete={() => setDeleteConfirm(area)}
            />
          ))
        )}
      </div>

      <AreaModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingArea(undefined);
        }}
        area={editingArea}
      />

      {deleteConfirm && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setDeleteConfirm(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div
              className="rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] w-full max-w-sm pointer-events-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4 text-red-500">
                <AlertCircle className="w-6 h-6" />
                <h3 className="text-lg font-semibold">Delete Area</h3>
              </div>
              <p className="text-text-primary mb-2">
                Are you sure you want to delete &quot;{deleteConfirm.name}&quot;?
              </p>
              {(entityCounts[deleteConfirm.area_id] || 0) > 0 && (
                <p className="text-sm text-text-secondary mb-4">
                  This area has {entityCounts[deleteConfirm.area_id]} entities assigned to it.
                  They will become unassigned.
                </p>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  disabled={deleting}
                  className="flex-1 px-4 py-2 rounded-lg bg-bg-secondary text-text-primary
                             hover:bg-bg-primary transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                             bg-red-500 text-white hover:bg-red-600 transition-colors font-medium
                             disabled:opacity-50"
                >
                  {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Delete
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

interface AreaCardProps {
  area: AreaRegistryEntry;
  entityCount: number;
  floorName: string | null;
  onEdit: () => void;
  onDelete: () => void;
}

function AreaCard({ area, entityCount, floorName, onEdit, onDelete }: AreaCardProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-[20px] border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.25)] transition-all group">
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-bg-card">
        <AreaIconDisplay iconId={area.icon} size="md" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-text-primary truncate">{area.name}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <span>{entityCount} entities</span>
          {floorName && (
            <>
              <span className="opacity-50">•</span>
              <span className="flex items-center gap-1">
                <Home className="w-3 h-3" />
                {floorName}
              </span>
            </>
          )}
          {area.aliases && area.aliases.length > 0 && (
            <>
              <span className="opacity-50">•</span>
              <span className="truncate" title={area.aliases.join(", ")}>
                {area.aliases.length} alias{area.aliases.length > 1 ? "es" : ""}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-card transition-colors"
          title="Edit area"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          className="p-2 rounded-lg text-text-secondary hover:text-red-500 hover:bg-red-500/10 transition-colors"
          title="Delete area"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

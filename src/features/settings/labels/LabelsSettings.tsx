"use client";

import React, { useState, useMemo } from "react";
import { Plus, Tag, Search, AlertCircle, Loader2 } from "lucide-react";
import { useRegistryStore, useLabelUsageCounts } from "@/stores/registryStore";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { LabelCard } from "./LabelCard";
import { LabelModal } from "./LabelModal";
import type { LabelRegistryEntry } from "@/stores/types";

export function LabelsSettings() {
  const { connection } = useHomeAssistant();
  const labels = useRegistryStore((s) => s.labels);
  const deleteLabel = useRegistryStore((s) => s.deleteLabel);
  const usageCounts = useLabelUsageCounts();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLabel, setEditingLabel] = useState<LabelRegistryEntry | undefined>();
  const [deleteConfirm, setDeleteConfirm] = useState<LabelRegistryEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredLabels = useMemo(() => {
    let result = [...labels].sort((a, b) => a.name.localeCompare(b.name));

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter((l) => l.name.toLowerCase().includes(searchLower));
    }

    return result;
  }, [labels, search]);

  const handleEdit = (label: LabelRegistryEntry) => {
    setEditingLabel(label);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingLabel(undefined);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteConfirm || !connection) return;

    setDeleting(true);
    try {
      await deleteLabel(connection, deleteConfirm.label_id);
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Failed to delete label:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-text-primary">Labels</h2>
          <span className="text-sm text-text-secondary">({labels.length})</span>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white
                     hover:bg-accent/80 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Label
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search labels..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                     text-text-primary placeholder:text-text-secondary
                     focus:outline-none focus:ring-1 focus:ring-accent/50"
        />
      </div>

      <div className="space-y-2">
        {filteredLabels.length === 0 ? (
          <div className="text-center py-12 text-text-secondary">
            <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>
              {labels.length === 0
                ? "No labels yet. Create your first label to get started."
                : "No labels match your search."}
            </p>
          </div>
        ) : (
          filteredLabels.map((label) => (
            <LabelCard
              key={label.label_id}
              label={label}
              usage={usageCounts[label.label_id] || { entities: 0, devices: 0, areas: 0, total: 0 }}
              onEdit={() => handleEdit(label)}
              onDelete={() => setDeleteConfirm(label)}
            />
          ))
        )}
      </div>

      <LabelModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingLabel(undefined);
        }}
        label={editingLabel}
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
                <h3 className="text-lg font-semibold">Delete Label</h3>
              </div>
              <p className="text-text-primary mb-2">
                Are you sure you want to delete &quot;{deleteConfirm.name}&quot;?
              </p>
              {(usageCounts[deleteConfirm.label_id]?.total || 0) > 0 && (
                <p className="text-sm text-text-secondary mb-4">
                  This will remove it from{" "}
                  {usageCounts[deleteConfirm.label_id]?.total} items.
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

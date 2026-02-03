"use client";

import React, { useState, useCallback, useEffect, useMemo } from "react";
import { X, Loader2, AlertCircle, MapPin, Plus, Pencil, Tag } from "lucide-react";
import { LabelPicker } from "@/components/labels";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import type { AreaRegistryEntry } from "@/stores/types";
import { AreaIconPicker, AreaIconDisplay } from "./AreaIconPicker";

interface FormData {
  name: string;
  floorId: string | null;
  icon: string | null;
  aliases: string;
  labels: string[];
}

interface FormErrors {
  name?: string;
  general?: string;
}

const getInitialFormData = (area?: AreaRegistryEntry): FormData => ({
  name: area?.name || "",
  floorId: area?.floor_id || null,
  icon: area?.icon || null,
  aliases: area?.aliases?.join(", ") || "",
  labels: area?.labels || [],
});

interface AreaModalProps {
  isOpen: boolean;
  onClose: () => void;
  area?: AreaRegistryEntry;
  defaultFloorId?: string | null;
}

export function AreaModal({ isOpen, onClose, area, defaultFloorId }: AreaModalProps) {
  const { connection } = useHomeAssistant();
  const areas = useRegistryStore((state) => state.areas);
  const floors = useRegistryStore((state) => state.floors);
  const createArea = useRegistryStore((state) => state.createArea);
  const updateArea = useRegistryStore((state) => state.updateArea);

  const isEditing = !!area;

  // Sort floors by level
  const sortedFloors = useMemo(() => {
    return [...floors].sort((a, b) => b.level - a.level);
  }, [floors]);

  // Form state
  const [formData, setFormData] = useState<FormData>(() => {
    const initial = getInitialFormData(area);
    if (!area && defaultFloorId) {
      initial.floorId = defaultFloorId;
    }
    return initial;
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  // Reset form when modal opens/area changes
  useEffect(() => {
    if (isOpen) {
      const initial = getInitialFormData(area);
      if (!area && defaultFloorId) {
        initial.floorId = defaultFloorId;
      }
      setFormData(initial);
      setErrors({});
      setShowIconPicker(false);
    }
  }, [isOpen, area, defaultFloorId]);

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.length > 64) {
      newErrors.name = "Name must be less than 64 characters";
    } else {
      // Check for duplicate names (excluding current area if editing)
      const isDuplicate = areas.some(
        (a) =>
          a.name.toLowerCase() === formData.name.trim().toLowerCase() &&
          a.area_id !== area?.area_id
      );
      if (isDuplicate) {
        newErrors.name = "An area with this name already exists";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, areas, area?.area_id]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateForm() || !connection) return;

      setSubmitting(true);
      setErrors({});

      try {
        const aliases = formData.aliases
          .split(",")
          .map((a) => a.trim())
          .filter((a) => a.length > 0);

        const payload = {
          name: formData.name.trim(),
          floor_id: formData.floorId,
          icon: formData.icon,
          aliases,
          labels: formData.labels,
        };

        if (isEditing && area) {
          await updateArea(connection, area.area_id, payload);
        } else {
          await createArea(connection, payload);
        }

        onClose();
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to save area";
        setErrors({ general: message });
      } finally {
        setSubmitting(false);
      }
    },
    [connection, formData, validateForm, isEditing, area, createArea, updateArea, onClose]
  );

  const handleClose = useCallback(() => {
    if (!submitting) {
      onClose();
    }
  }, [submitting, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] w-full max-w-md pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
            <div className="flex items-center gap-2">
              {isEditing ? (
                <Pencil className="w-5 h-5 text-accent" />
              ) : (
                <Plus className="w-5 h-5 text-accent" />
              )}
              <h2 className="text-lg font-semibold text-text-primary">
                {isEditing ? "Edit Area" : "Add Area"}
              </h2>
            </div>
            <button
              onClick={handleClose}
              disabled={submitting}
              className="p-1 rounded-lg text-text-secondary hover:text-text-primary
                         hover:bg-bg-secondary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* General Error */}
              {errors.general && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-500">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{errors.general}</p>
                </div>
              )}

              {/* Icon + Name Row */}
              <div className="flex items-start gap-3">
                {/* Icon Picker Button */}
                <div className="flex-shrink-0">
                  <label className="block text-sm text-text-secondary mb-1">Icon</label>
                  <button
                    type="button"
                    onClick={() => setShowIconPicker(!showIconPicker)}
                    className={cn(
                      "w-12 h-12 rounded-lg border flex items-center justify-center transition-colors",
                      showIconPicker
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border bg-bg-secondary text-text-secondary hover:text-text-primary hover:border-accent/50"
                    )}
                  >
                    <AreaIconDisplay iconId={formData.icon} size="lg" />
                  </button>
                </div>

                {/* Name Input */}
                <div className="flex-1">
                  <label className="block text-sm text-text-secondary mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Living Room"
                    autoFocus
                    className={cn(
                      "w-full px-3 py-2 rounded-lg bg-bg-secondary border",
                      "text-text-primary placeholder:text-text-secondary",
                      "focus:outline-none focus:ring-2 focus:ring-accent",
                      errors.name ? "border-red-500" : "border-border"
                    )}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                  )}
                </div>
              </div>

              {/* Icon Picker Dropdown */}
              {showIconPicker && (
                <div className="p-3 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]">
                  <AreaIconPicker
                    value={formData.icon}
                    onChange={(icon) => {
                      updateField("icon", icon);
                      setShowIconPicker(false);
                    }}
                  />
                </div>
              )}

              {/* Floor Select */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Floor
                </label>
                <select
                  value={formData.floorId || ""}
                  onChange={(e) => updateField("floorId", e.target.value || null)}
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
                >
                  <option value="">No floor assigned</option>
                  {sortedFloors.map((floor) => (
                    <option key={floor.floor_id} value={floor.floor_id}>
                      {floor.name} (Level {floor.level})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-text-secondary mt-1">
                  Assign this area to a floor for better organization
                </p>
              </div>

              {/* Aliases */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Aliases
                </label>
                <input
                  type="text"
                  value={formData.aliases}
                  onChange={(e) => updateField("aliases", e.target.value)}
                  placeholder="Lounge, TV Room"
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary placeholder:text-text-secondary
                           focus:outline-none focus:ring-1 focus:ring-accent/50"
                />
                <p className="text-xs text-text-secondary mt-1">
                  Comma-separated alternative names for voice assistants
                </p>
              </div>

              {/* Labels */}
              <div>
                <label className="block text-sm text-text-secondary mb-1 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" />
                  Labels
                </label>
                <LabelPicker
                  labelIds={formData.labels}
                  onChange={(newLabels) => updateField("labels", newLabels)}
                />
                <p className="text-xs text-text-secondary mt-1">
                  Organize areas with labels for filtering and grouping
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={handleClose}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 rounded-lg bg-bg-secondary text-text-primary
                           hover:bg-bg-primary transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
                           bg-accent text-white hover:bg-accent/80 transition-colors font-medium
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <MapPin className="w-5 h-5" />
                )}
                {isEditing ? "Save Changes" : "Add Area"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

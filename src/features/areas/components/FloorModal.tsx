"use client";

import React, { useState, useCallback, useEffect } from "react";
import { X, Loader2, AlertCircle, Building, Plus, Pencil } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import type { FloorRegistryEntry } from "@/stores/types";
import { AreaIconPicker, AreaIconDisplay } from "./AreaIconPicker";

interface FormData {
  name: string;
  level: string;
  icon: string | null;
  aliases: string;
}

interface FormErrors {
  name?: string;
  level?: string;
  general?: string;
}

const getInitialFormData = (floor?: FloorRegistryEntry): FormData => ({
  name: floor?.name || "",
  level: floor?.level?.toString() || "0",
  icon: floor?.icon || null,
  aliases: floor?.aliases?.join(", ") || "",
});

interface FloorModalProps {
  isOpen: boolean;
  onClose: () => void;
  floor?: FloorRegistryEntry;
}

export function FloorModal({ isOpen, onClose, floor }: FloorModalProps) {
  const { connection } = useHomeAssistant();
  const floors = useRegistryStore((state) => state.floors);
  const createFloor = useRegistryStore((state) => state.createFloor);
  const updateFloor = useRegistryStore((state) => state.updateFloor);

  const isEditing = !!floor;

  // Form state
  const [formData, setFormData] = useState<FormData>(getInitialFormData(floor));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  // Reset form when modal opens/floor changes
  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormData(floor));
      setErrors({});
      setShowIconPicker(false);
    }
  }, [isOpen, floor]);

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
      // Check for duplicate names (excluding current floor if editing)
      const isDuplicate = floors.some(
        (f) =>
          f.name.toLowerCase() === formData.name.trim().toLowerCase() &&
          f.floor_id !== floor?.floor_id
      );
      if (isDuplicate) {
        newErrors.name = "A floor with this name already exists";
      }
    }

    // Level validation
    const levelNum = parseInt(formData.level, 10);
    if (isNaN(levelNum)) {
      newErrors.level = "Level must be a number";
    } else if (levelNum < -10 || levelNum > 100) {
      newErrors.level = "Level must be between -10 and 100";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, floors, floor?.floor_id]);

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
          level: parseInt(formData.level, 10),
          icon: formData.icon,
          aliases,
        };

        if (isEditing && floor) {
          await updateFloor(connection, floor.floor_id, payload);
        } else {
          await createFloor(connection, payload);
        }

        onClose();
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to save floor";
        setErrors({ general: message });
      } finally {
        setSubmitting(false);
      }
    },
    [connection, formData, validateForm, isEditing, floor, createFloor, updateFloor, onClose]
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
                {isEditing ? "Edit Floor" : "Add Floor"}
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
                    placeholder="Ground Floor"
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

              {/* Level */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Level <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.level}
                  onChange={(e) => updateField("level", e.target.value)}
                  min={-10}
                  max={100}
                  className={cn(
                    "w-full px-3 py-2 rounded-lg border bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]",
                    "text-text-primary placeholder:text-text-secondary",
                    "focus:outline-none focus:ring-1 focus:ring-accent/50",
                    errors.level ? "border-red-500" : "border-transparent"
                  )}
                />
                {errors.level ? (
                  <p className="text-xs text-red-500 mt-1">{errors.level}</p>
                ) : (
                  <p className="text-xs text-text-secondary mt-1">
                    Floor level for sorting (0 = ground floor, negative for basement)
                  </p>
                )}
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
                  placeholder="Main floor, First floor"
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary placeholder:text-text-secondary
                           focus:outline-none focus:ring-1 focus:ring-accent/50"
                />
                <p className="text-xs text-text-secondary mt-1">
                  Comma-separated alternative names for voice assistants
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
                  <Building className="w-5 h-5" />
                )}
                {isEditing ? "Save Changes" : "Add Floor"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

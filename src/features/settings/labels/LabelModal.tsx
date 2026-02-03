"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Loader2, Tag, AlertCircle } from "lucide-react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useRegistryStore } from "@/stores/registryStore";
import type { LabelRegistryEntry } from "@/stores/types";
import { LabelColorPalette } from "@/components/labels";
import { DEFAULT_LABEL_COLOR, getLabelColorByHex, type LabelColor } from "@/lib/constants/labelColors";

interface FormData {
  name: string;
  color: LabelColor;
  icon: string;
  description: string;
}

interface LabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  label?: LabelRegistryEntry;
}

export function LabelModal({ isOpen, onClose, label }: LabelModalProps) {
  const { connection } = useHomeAssistant();
  const labels = useRegistryStore((s) => s.labels);
  const createLabel = useRegistryStore((s) => s.createLabel);
  const updateLabel = useRegistryStore((s) => s.updateLabel);

  const isEditing = !!label;

  const [formData, setFormData] = useState<FormData>({
    name: "",
    color: DEFAULT_LABEL_COLOR,
    icon: "",
    description: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (label) {
        setFormData({
          name: label.name,
          color: getLabelColorByHex(label.color),
          icon: label.icon || "",
          description: label.description || "",
        });
      } else {
        setFormData({
          name: "",
          color: DEFAULT_LABEL_COLOR,
          icon: "",
          description: "",
        });
      }
      setError(null);
    }
  }, [isOpen, label]);

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const validate = useCallback((): boolean => {
    if (!formData.name.trim()) {
      setError("Name is required");
      return false;
    }

    const isDuplicate = labels.some(
      (l) =>
        l.name.toLowerCase() === formData.name.trim().toLowerCase() &&
        l.label_id !== label?.label_id
    );
    if (isDuplicate) {
      setError("A label with this name already exists");
      return false;
    }

    return true;
  }, [formData.name, labels, label?.label_id]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validate() || !connection) return;

      setSubmitting(true);
      setError(null);

      try {
        const payload = {
          name: formData.name.trim(),
          color: formData.color.hex,
          icon: formData.icon.trim() || null,
          description: formData.description.trim() || null,
        };

        if (isEditing && label) {
          await updateLabel(connection, label.label_id, payload);
        } else {
          await createLabel(connection, payload);
        }

        onClose();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to save label";
        setError(message);
      } finally {
        setSubmitting(false);
      }
    },
    [connection, formData, validate, isEditing, label, createLabel, updateLabel, onClose]
  );

  const handleClose = useCallback(() => {
    if (!submitting) {
      onClose();
    }
  }, [submitting, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={handleClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] w-full max-w-md pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-semibold text-text-primary">
                {isEditing ? "Edit Label" : "Add Label"}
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

          <form onSubmit={handleSubmit}>
            <div className="p-4 space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-500">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Enter label name"
                  autoFocus
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary placeholder:text-text-secondary
                             focus:outline-none focus:ring-1 focus:ring-accent/50"
                />
              </div>

              <div>
                <label className="block text-sm text-text-secondary mb-2">Color</label>
                <LabelColorPalette
                  value={formData.color.hex}
                  onChange={(color) => updateField("color", color)}
                />
              </div>

              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Icon (optional)
                </label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) => updateField("icon", e.target.value)}
                  placeholder="mdi:tag"
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary placeholder:text-text-secondary
                             focus:outline-none focus:ring-1 focus:ring-accent/50"
                />
                <p className="text-xs text-text-secondary mt-1">
                  Material Design icon name (e.g., mdi:home, mdi:lightbulb)
                </p>
              </div>

              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="What is this label used for?"
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary placeholder:text-text-secondary resize-none
                             focus:outline-none focus:ring-1 focus:ring-accent/50"
                />
              </div>
            </div>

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
                {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                {isEditing ? "Save Changes" : "Add Label"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

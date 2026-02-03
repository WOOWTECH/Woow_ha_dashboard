"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Connection } from "home-assistant-js-websocket";
import { X, CheckSquare, Calendar, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface TodoEntity {
  entityId: string;
  name: string;
}

interface AddTodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  connection: Connection | null;
  todoLists: TodoEntity[];
  onItemAdded: () => void;
}

export function AddTodoModal({
  isOpen,
  onClose,
  connection,
  todoLists,
  onItemAdded,
}: AddTodoModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [selectedList, setSelectedList] = useState(todoLists[0]?.entityId || "");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  const resetForm = () => {
    setSummary("");
    setDescription("");
    setDueDate("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!connection || !selectedList || !summary.trim()) {
      setError("Please fill in required fields");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const serviceData: Record<string, unknown> = {
        entity_id: selectedList,
        item: summary.trim(),
      };

      if (dueDate) {
        serviceData.due_date = dueDate;
      }

      if (description.trim()) {
        serviceData.description = description.trim();
      }

      await connection.sendMessagePromise({
        type: "call_service",
        domain: "todo",
        service: "add_item",
        service_data: serviceData,
      });

      resetForm();
      onItemAdded();
      onClose();
    } catch (err) {
      console.error("Failed to create todo item:", err);
      setError(err instanceof Error ? err.message : "Failed to create item");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      resetForm();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2
                       md:w-full md:max-w-lg md:max-h-[90vh] overflow-hidden
                       bg-bg-card rounded-2xl shadow-xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <h2 className="text-lg font-semibold text-text-primary">Add To-Do Item</h2>
              <button
                onClick={handleClose}
                disabled={loading}
                className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* List Select */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  To-Do List
                </label>
                <select
                  value={selectedList}
                  onChange={(e) => setSelectedList(e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
                >
                  {todoLists.map((list) => (
                    <option key={list.entityId} value={list.entityId}>
                      {list.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Summary */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  <span className="text-red-500">*</span> Task
                </label>
                <div className="relative">
                  <CheckSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="What needs to be done?"
                    disabled={loading}
                    required
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary placeholder:text-text-secondary
                             focus:outline-none focus:ring-1 focus:ring-accent/50"
                  />
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Due Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    disabled={loading}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Description
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 w-4 h-4 text-text-secondary" />
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add details..."
                    disabled={loading}
                    rows={3}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary placeholder:text-text-secondary resize-none
                             focus:outline-none focus:ring-1 focus:ring-accent/50"
                  />
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 text-red-500 text-sm">
                  {error}
                </div>
              )}
            </form>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="px-4 py-2 text-sm rounded-lg text-text-secondary hover:bg-bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading || !summary.trim()}
                className={cn(
                  "px-4 py-2 text-sm rounded-lg bg-accent text-white font-medium",
                  "hover:bg-accent/90 transition-colors",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "flex items-center gap-2"
                )}
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Add Task
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

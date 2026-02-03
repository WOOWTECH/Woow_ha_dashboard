"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Connection } from "home-assistant-js-websocket";
import { X, Calendar, Clock, MapPin, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  connection: Connection | null;
  calendars: { entityId: string; name: string }[];
  onEventAdded: () => void;
}

export function AddEventModal({
  isOpen,
  onClose,
  connection,
  calendars,
  onEventAdded,
}: AddEventModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [selectedCalendar, setSelectedCalendar] = useState(calendars[0]?.entityId || "");
  const [summary, setSummary] = useState("");

  // Update selected calendar when calendars list changes
  useEffect(() => {
    if (calendars.length > 0 && !selectedCalendar) {
      setSelectedCalendar(calendars[0].entityId);
    }
  }, [calendars, selectedCalendar]);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 16);
  });
  const [endDate, setEndDate] = useState(() => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    return now.toISOString().slice(0, 16);
  });
  const [allDay, setAllDay] = useState(false);

  const resetForm = () => {
    setSummary("");
    setDescription("");
    setLocation("");
    setAllDay(false);
    setError(null);
    const now = new Date();
    setStartDate(now.toISOString().slice(0, 16));
    now.setHours(now.getHours() + 1);
    setEndDate(now.toISOString().slice(0, 16));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!connection || !selectedCalendar || !summary.trim()) {
      setError("Please fill in required fields");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const serviceData: Record<string, unknown> = {
        summary: summary.trim(),
      };

      if (allDay) {
        serviceData.start_date = startDate.slice(0, 10);
        serviceData.end_date = endDate.slice(0, 10);
      } else {
        serviceData.start_date_time = new Date(startDate).toISOString();
        serviceData.end_date_time = new Date(endDate).toISOString();
      }

      if (description.trim()) {
        serviceData.description = description.trim();
      }
      if (location.trim()) {
        serviceData.location = location.trim();
      }

      await connection.sendMessagePromise({
        type: "call_service",
        domain: "calendar",
        service: "create_event",
        service_data: serviceData,
        target: {
          entity_id: selectedCalendar,
        },
      });

      resetForm();
      onEventAdded();
      onClose();
    } catch (err: unknown) {
      console.error("Failed to create event:", err);
      let errorMessage = "Failed to create event";
      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (err && typeof err === "object") {
        const errObj = err as Record<string, unknown>;
        if (errObj.message) {
          errorMessage = String(errObj.message);
        } else if (errObj.error) {
          errorMessage = String(errObj.error);
        } else if (errObj.code) {
          errorMessage = `Error code: ${errObj.code}`;
        } else {
          errorMessage = JSON.stringify(err);
        }
      }
      setError(errorMessage);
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
              <h2 className="text-lg font-semibold text-text-primary">Add Calendar Event</h2>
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
              {/* Calendar Select */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Calendar
                </label>
                <select
                  value={selectedCalendar}
                  onChange={(e) => setSelectedCalendar(e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
                >
                  {calendars.map((cal) => (
                    <option key={cal.entityId} value={cal.entityId}>
                      {cal.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Summary */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  <span className="text-red-500">*</span> Event Title
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Event title..."
                    disabled={loading}
                    required
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary placeholder:text-text-secondary
                             focus:outline-none focus:ring-1 focus:ring-accent/50"
                  />
                </div>
              </div>

              {/* All Day Toggle */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="allDay"
                  checked={allDay}
                  onChange={(e) => setAllDay(e.target.checked)}
                  disabled={loading}
                  className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
                />
                <label htmlFor="allDay" className="text-sm text-text-primary">
                  All day event
                </label>
              </div>

              {/* Start Date/Time */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Start
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type={allDay ? "date" : "datetime-local"}
                    value={allDay ? startDate.slice(0, 10) : startDate}
                    onChange={(e) => setStartDate(allDay ? e.target.value + "T00:00" : e.target.value)}
                    disabled={loading}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
                  />
                </div>
              </div>

              {/* End Date/Time */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  End
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type={allDay ? "date" : "datetime-local"}
                    value={allDay ? endDate.slice(0, 10) : endDate}
                    onChange={(e) => setEndDate(allDay ? e.target.value + "T23:59" : e.target.value)}
                    disabled={loading}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Add location..."
                    disabled={loading}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                             text-text-primary placeholder:text-text-secondary
                             focus:outline-none focus:ring-1 focus:ring-accent/50"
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
                    placeholder="Add description..."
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
                Create Event
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

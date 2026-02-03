"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, MapPin, FileText, Tag } from "lucide-react";
import type { CalendarEvent } from "./useCalendarEvents";
import { format } from "date-fns";
import { cn } from "@/lib/utils/cn";

interface EventModalProps {
  event: CalendarEvent | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EventModal({ event, isOpen, onClose }: EventModalProps) {
  if (!event) return null;

  const formatDateTime = (date: Date, allDay: boolean) => {
    if (allDay) {
      return format(date, "EEEE, MMMM d, yyyy");
    }
    return format(date, "EEEE, MMMM d, yyyy 'at' h:mm a");
  };

  const formatTimeRange = () => {
    if (event.allDay) {
      const startStr = format(event.start, "MMM d");
      const endDate = new Date(event.end);
      endDate.setDate(endDate.getDate() - 1); // All-day events end at midnight of next day
      const endStr = format(endDate, "MMM d, yyyy");

      if (startStr === format(endDate, "MMM d")) {
        return format(event.start, "EEEE, MMMM d, yyyy");
      }
      return `${startStr} - ${endStr}`;
    }

    const startStr = format(event.start, "h:mm a");
    const endStr = format(event.end, "h:mm a");
    const dateStr = format(event.start, "EEEE, MMMM d, yyyy");

    return `${dateStr}, ${startStr} - ${endStr}`;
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
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2
                       md:w-full md:max-w-md overflow-hidden
                       bg-bg-card rounded-2xl shadow-xl z-50 flex flex-col"
          >
            {/* Header with color bar */}
            <div
              className="h-2"
              style={{ backgroundColor: event.backgroundColor }}
            />

            {/* Content */}
            <div className="p-6">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-bg-secondary transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>

              {/* Title */}
              <h2 className="text-xl font-semibold text-text-primary mb-4 pr-8">
                {event.title}
              </h2>

              {/* Details */}
              <div className="space-y-3">
                {/* Time */}
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-text-secondary mt-0.5" />
                  <div>
                    <p className="text-sm text-text-primary">{formatTimeRange()}</p>
                    {event.allDay && (
                      <p className="text-xs text-text-secondary mt-0.5">All day</p>
                    )}
                  </div>
                </div>

                {/* Location */}
                {event.extendedProps.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-text-secondary mt-0.5" />
                    <p className="text-sm text-text-primary">
                      {event.extendedProps.location}
                    </p>
                  </div>
                )}

                {/* Description */}
                {event.extendedProps.description && (
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-text-secondary mt-0.5" />
                    <p className="text-sm text-text-primary whitespace-pre-wrap">
                      {event.extendedProps.description}
                    </p>
                  </div>
                )}

                {/* Calendar source */}
                <div className="flex items-center gap-3 pt-3 mt-4 bg-black/[0.02] dark:bg-white/[0.02] -mx-4 px-4 pb-3">
                  <Tag className="w-4 h-4 text-text-secondary" />
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: event.backgroundColor }}
                    />
                    <span className="text-sm text-text-secondary capitalize">
                      {event.extendedProps.calendarName}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

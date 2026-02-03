"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import { EventClickArg } from "@fullcalendar/core";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import {
  useCalendarEvents,
  useCalendarEntities,
  getCalendarColor,
  type CalendarEvent,
} from "./useCalendarEvents";
import { CalendarSelector } from "./CalendarSidebar";
import { EventModal } from "./EventModal";
import { AddEventModal } from "./AddEventModal";
import { Calendar as CalendarIcon, RefreshCw, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type CalendarViewType = "dayGridMonth" | "timeGridWeek" | "timeGridDay" | "listWeek";

const STORAGE_KEY_SELECTED = "ha-dashboard-calendar-selected";
const STORAGE_KEY_VIEW = "ha-dashboard-calendar-view";

export function CalendarView() {
  const { entities, connection } = useHomeAssistant();
  const calendars = useCalendarEntities(entities);
  const calendarRef = useRef<FullCalendar>(null);

  // Selected calendars (persisted)
  const [selectedCalendars, setSelectedCalendars] = useState<string[]>([]);
  const [currentView, setCurrentView] = useState<CalendarViewType>("dayGridMonth");

  // Date range for fetching events
  const [dateRange, setDateRange] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    return { start, end };
  });

  // Event modal state
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);

  // Calendar list for AddEventModal
  const calendarList = useMemo(() => {
    return calendars.map((c) => ({
      entityId: c.entityId,
      name: c.name,
    }));
  }, [calendars]);

  // Fetch events
  const { events, loading, error, refetch } = useCalendarEvents(
    connection,
    selectedCalendars,
    dateRange.start,
    dateRange.end
  );

  // Load persisted settings
  useEffect(() => {
    try {
      const savedSelected = localStorage.getItem(STORAGE_KEY_SELECTED);
      const savedView = localStorage.getItem(STORAGE_KEY_VIEW);

      if (savedSelected) {
        const parsed = JSON.parse(savedSelected);
        if (Array.isArray(parsed)) {
          setSelectedCalendars(parsed);
        }
      }

      if (savedView && ["dayGridMonth", "timeGridWeek", "timeGridDay", "listWeek"].includes(savedView)) {
        setCurrentView(savedView as CalendarViewType);
      }
    } catch (err) {
      console.error("Failed to load calendar settings:", err);
    }
  }, []);

  // Auto-select all calendars if none selected and calendars are available
  useEffect(() => {
    if (calendars.length > 0 && selectedCalendars.length === 0) {
      const allIds = calendars.map((c) => c.entityId);
      setSelectedCalendars(allIds);
      localStorage.setItem(STORAGE_KEY_SELECTED, JSON.stringify(allIds));
    }
  }, [calendars, selectedCalendars.length]);

  // Handle calendar selection
  const handleCalendarToggle = useCallback((entityId: string) => {
    setSelectedCalendars((prev) => {
      const newSelected = prev.includes(entityId)
        ? prev.filter((id) => id !== entityId)
        : [...prev, entityId];
      localStorage.setItem(STORAGE_KEY_SELECTED, JSON.stringify(newSelected));
      return newSelected;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    const allIds = calendars.map((c) => c.entityId);
    setSelectedCalendars(allIds);
    localStorage.setItem(STORAGE_KEY_SELECTED, JSON.stringify(allIds));
  }, [calendars]);

  const handleClearAll = useCallback(() => {
    setSelectedCalendars([]);
    localStorage.setItem(STORAGE_KEY_SELECTED, JSON.stringify([]));
  }, []);

  // Handle date range change
  const handleDatesSet = useCallback((info: { start: Date; end: Date }) => {
    // Add buffer of 1 month on each side
    const start = new Date(info.start);
    start.setMonth(start.getMonth() - 1);
    const end = new Date(info.end);
    end.setMonth(end.getMonth() + 1);
    setDateRange({ start, end });
  }, []);

  // Handle view change
  const handleViewChange = useCallback((view: CalendarViewType) => {
    setCurrentView(view);
    localStorage.setItem(STORAGE_KEY_VIEW, view);
    // Use FullCalendar API to change the view
    if (calendarRef.current) {
      calendarRef.current.getApi().changeView(view);
    }
  }, []);

  // Handle event click
  const handleEventClick = useCallback((info: EventClickArg) => {
    const props = info.event.extendedProps as CalendarEvent["extendedProps"];
    const event: CalendarEvent = {
      id: info.event.id,
      title: info.event.title,
      start: info.event.start || new Date(),
      end: info.event.end || new Date(),
      allDay: info.event.allDay,
      backgroundColor: info.event.backgroundColor,
      borderColor: info.event.backgroundColor,
      extendedProps: props,
    };
    setSelectedEvent(event);
  }, []);

  // Convert events for FullCalendar
  const calendarEvents = useMemo(() => {
    return events.map((event) => ({
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      allDay: event.allDay,
      backgroundColor: event.backgroundColor,
      borderColor: event.borderColor,
      extendedProps: event.extendedProps,
    }));
  }, [events]);

  // Calendar colors for sidebar
  const calendarColors = useMemo(() => {
    const allIds = calendars.map((c) => c.entityId);
    return Object.fromEntries(
      calendars.map((c) => [c.entityId, getCalendarColor(c.entityId, allIds)])
    );
  }, [calendars]);

  if (calendars.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <CalendarIcon className="w-12 h-12 text-text-secondary mb-4" />
        <h2 className="text-xl font-semibold text-text-primary mb-2">No Calendars Found</h2>
        <p className="text-text-secondary">
          No calendar entities are available in Home Assistant.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Main Calendar */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
          <h1 className="text-xl font-bold text-text-primary">Calendar</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => refetch()}
              disabled={loading}
              className={cn(
                "p-2 rounded-lg hover:bg-bg-secondary transition-colors",
                loading && "opacity-50"
              )}
              title="Refresh"
            >
              <RefreshCw className={cn("w-5 h-5 text-text-secondary", loading && "animate-spin")} />
            </button>
            <div className="flex rounded-[12px] border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.2)] overflow-hidden">
              {(["dayGridMonth", "timeGridWeek", "timeGridDay", "listWeek"] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => handleViewChange(view)}
                  className={cn(
                    "px-3 py-1.5 text-sm transition-colors",
                    currentView === view
                      ? "bg-accent text-white"
                      : "bg-bg-secondary text-text-secondary hover:text-text-primary"
                  )}
                >
                  {view === "dayGridMonth" && "Month"}
                  {view === "timeGridWeek" && "Week"}
                  {view === "timeGridDay" && "Day"}
                  {view === "listWeek" && "List"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calendar Selector Row */}
        <div className="px-4 py-3 border-b border-transparent bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm">
          <CalendarSelector
            calendars={calendars}
            selectedCalendars={selectedCalendars}
            calendarColors={calendarColors}
            onToggle={handleCalendarToggle}
            onSelectAll={handleSelectAll}
            onClearAll={handleClearAll}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-500/10 text-red-500 text-sm">
            {error}
          </div>
        )}

        {/* Calendar */}
        <div className="flex-1 p-4 overflow-auto">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
            initialView={currentView}
            events={calendarEvents}
            datesSet={handleDatesSet}
            eventClick={handleEventClick}
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "",
            }}
            height="100%"
            nowIndicator
            eventDisplay="block"
            eventTimeFormat={{
              hour: "numeric",
              minute: "2-digit",
              meridiem: "short",
            }}
            slotMinTime="06:00:00"
            slotMaxTime="22:00:00"
          />
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsAddEventOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-accent text-white shadow-lg
                   hover:bg-accent/90 transition-all hover:scale-105 flex items-center justify-center z-30"
        title="Add Event"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Event Modal */}
      <EventModal
        event={selectedEvent}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />

      {/* Add Event Modal */}
      <AddEventModal
        isOpen={isAddEventOpen}
        onClose={() => setIsAddEventOpen(false)}
        connection={connection}
        calendars={calendarList}
        onEventAdded={refetch}
      />
    </div>
  );
}

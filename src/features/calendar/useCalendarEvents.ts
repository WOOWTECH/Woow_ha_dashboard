"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Connection } from "home-assistant-js-websocket";
import type { HassEntity } from "@/types/ha";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  backgroundColor: string;
  borderColor: string;
  extendedProps: {
    description?: string;
    location?: string;
    calendarId: string;
    calendarName: string;
  };
}

interface HACalendarEvent {
  start: string;
  end: string;
  summary: string;
  description?: string;
  location?: string;
  uid?: string;
  recurrence_id?: string;
  rrule?: string;
}

// Predefined colors for calendars
const CALENDAR_COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
];

/**
 * Hook to fetch calendar events from Home Assistant
 */
export function useCalendarEvents(
  connection: Connection | null,
  calendarEntityIds: string[],
  startDate: Date,
  endDate: Date
) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Stabilize references to avoid infinite loops
  const calendarIdsKey = useMemo(() => calendarEntityIds.join(","), [calendarEntityIds]);
  const startTime = startDate.getTime();
  const endTime = endDate.getTime();

  const fetchEvents = useCallback(async () => {
    const ids = calendarIdsKey.split(",").filter(Boolean);
    if (!connection || ids.length === 0) {
      setEvents([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const allEvents: CalendarEvent[] = [];

      // Format dates for HA API (YYYY-MM-DDTHH:MM:SS format)
      const startISO = new Date(startTime).toISOString();
      const endISO = new Date(endTime).toISOString();

      // Fetch events from each calendar in parallel
      const results = await Promise.allSettled(
        ids.map(async (entityId, index) => {
          // Try the calendars/list_events endpoint first (newer HA versions)
          try {
            const response = await connection.sendMessagePromise<{ events: Record<string, HACalendarEvent[]> }>({
              type: "calendars/list_events",
              start_time: startISO,
              end_time: endISO,
              entity_ids: [entityId],
            });

            const calendarEvents = response?.events?.[entityId] || [];
            const color = CALENDAR_COLORS[index % CALENDAR_COLORS.length];
            const calendarName = entityId.replace("calendar.", "").replace(/_/g, " ");

            return calendarEvents.map((event, eventIndex) => ({
              id: `${entityId}-${event.uid || eventIndex}-${event.start}`,
              title: event.summary,
              start: new Date(event.start),
              end: new Date(event.end),
              allDay: !event.start.includes("T"),
              backgroundColor: color,
              borderColor: color,
              extendedProps: {
                description: event.description,
                location: event.location,
                calendarId: entityId,
                calendarName,
              },
            }));
          } catch {
            // Fallback to service call method
            const response = await connection.sendMessagePromise<{ response: Record<string, { events: HACalendarEvent[] }> }>({
              type: "call_service",
              domain: "calendar",
              service: "get_events",
              service_data: {
                start_date_time: startISO,
                end_date_time: endISO,
              },
              target: {
                entity_id: entityId,
              },
              return_response: true,
            });

            const calendarEvents = response?.response?.[entityId]?.events || [];
            const color = CALENDAR_COLORS[index % CALENDAR_COLORS.length];
            const calendarName = entityId.replace("calendar.", "").replace(/_/g, " ");

            return calendarEvents.map((event, eventIndex) => ({
              id: `${entityId}-${event.uid || eventIndex}-${event.start}`,
              title: event.summary,
              start: new Date(event.start),
              end: new Date(event.end),
              allDay: !event.start.includes("T"),
              backgroundColor: color,
              borderColor: color,
              extendedProps: {
                description: event.description,
                location: event.location,
                calendarId: entityId,
                calendarName,
              },
            }));
          }
        })
      );

      // Collect successful results
      results.forEach((result) => {
        if (result.status === "fulfilled") {
          allEvents.push(...result.value);
        } else {
          console.error("Failed to fetch calendar:", result.reason);
        }
      });

      // Sort by start date
      allEvents.sort((a, b) => a.start.getTime() - b.start.getTime());

      setEvents(allEvents);
    } catch (err) {
      console.error("Failed to fetch calendar events:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  }, [connection, calendarIdsKey, startTime, endTime]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, loading, error, refetch: fetchEvents };
}

/**
 * Hook to get available calendar entities
 */
export function useCalendarEntities(entities: Record<string, HassEntity>) {
  return useMemo(() => {
    return Object.values(entities)
      .filter((entity) => entity.entity_id.startsWith("calendar."))
      .map((entity) => ({
        entityId: entity.entity_id,
        name: entity.attributes.friendly_name || entity.entity_id.replace("calendar.", "").replace(/_/g, " "),
        state: entity.state,
      }));
  }, [entities]);
}

/**
 * Get color for a calendar entity
 */
export function getCalendarColor(entityId: string, allCalendarIds: string[]): string {
  const index = allCalendarIds.indexOf(entityId);
  return CALENDAR_COLORS[index >= 0 ? index % CALENDAR_COLORS.length : 0];
}

"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";
import { AreasView } from "@/features/areas/AreasView";
import { DevicesView } from "@/features/devices/DevicesView";
import { EntitiesView } from "@/features/entities/EntitiesView";
import { ActivatablesView } from "@/features/activatables/ActivatablesView";
import { CalendarView } from "@/features/calendar";
import { TodoView } from "@/features/todo";
import { HistoryView } from "@/features/history-page";
import { ActivityView } from "@/features/activity";

export function MainContent() {
  const { activeSection } = useSidebar();

  switch (activeSection) {
    case "areas":
      return <AreasView />;
    case "devices":
      return <DevicesView />;
    case "entities":
      return <EntitiesView />;
    case "scenes":
      return <ActivatablesView type="scenes" />;
    case "scripts":
      return <ActivatablesView type="scripts" />;
    case "automations":
      return <ActivatablesView type="automations" />;
    case "calendar":
      return <CalendarView />;
    case "todo":
      return <TodoView />;
    case "history":
      return <HistoryView />;
    case "activity":
      return <ActivityView />;
    default:
      return <AreasView />;
  }
}

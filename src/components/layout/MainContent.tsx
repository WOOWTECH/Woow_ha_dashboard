"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";
import { DashboardView } from "@/features/dashboard";
import { SpaceView } from "@/features/space";
import { ControlView } from "@/features/control";
import { PlannerView } from "@/features/planner";
import { SettingsView } from "@/features/settings";

export function MainContent() {
  const { activeSection } = useSidebar();

  switch (activeSection) {
    case "dashboard":
      return <DashboardView />;
    case "space":
      return <SpaceView />;
    case "control":
      return <ControlView />;
    case "planner":
      return <PlannerView />;
    case "settings":
      return <SettingsView />;
    default:
      return <DashboardView />;
  }
}

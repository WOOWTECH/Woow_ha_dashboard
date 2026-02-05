"use client";

import React, { lazy, Suspense } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useStoreInitializer } from "@/hooks/useStoreInitializer";
import { LoginPage } from "@/features/auth";
import { LoadingScreen } from "@/components/ui";

// Lazy load heavy components that include @mdi/js
// This prevents the full icon library from loading until the user is connected
const AppShell = lazy(() => import("@/components/layout/AppShell").then(m => ({ default: m.AppShell })));
const ModalManager = lazy(() => import("@/components/ModalManager").then(m => ({ default: m.ModalManager })));

export default function Home() {
  const { connection, status } = useHomeAssistant();

  // Initialize Zustand stores when connected
  useStoreInitializer(connection, status);

  // Show loading while connecting
  if (status === "connecting") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <LoadingScreen message="Connecting to Home Assistant..." />
      </div>
    );
  }

  // Show dashboard when connected
  if (status === "connected") {
    return (
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-bg-primary">
          <LoadingScreen message="Loading dashboard..." />
        </div>
      }>
        <AppShell />
        <ModalManager />
      </Suspense>
    );
  }

  // Default: Show login page (disconnected, error, or initial state)
  return <LoginPage />;
}

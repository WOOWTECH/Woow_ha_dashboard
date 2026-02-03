"use client";

import React from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useStoreInitializer } from "@/hooks/useStoreInitializer";
import { AppShell } from "@/components/layout";
import { ModalManager } from "@/components/ModalManager";
import { LoginPage } from "@/features/auth";
import { LoadingScreen } from "@/components/ui";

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

  // Show login page when disconnected or error
  if (status === "disconnected" || status === "error") {
    return <LoginPage />;
  }

  // Connected - show dashboard with AppShell
  return (
    <>
      <AppShell />
      <ModalManager />
    </>
  );
}

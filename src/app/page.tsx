"use client";

import React from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useStoreInitializer } from "@/hooks/useStoreInitializer";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout";
import { ModalManager } from "@/components/ModalManager";
import { SetupForm } from "@/features/connection";
import { LoginPage } from "@/features/auth";
import { LoadingScreen, ErrorBanner } from "@/components/ui";

export default function Home() {
  const { isAuthenticated, isInitialized } = useAuth();
  const { connection, status, error, connect, clearError, retry } = useHomeAssistant();

  // Initialize Zustand stores when connected
  useStoreInitializer(connection, status);

  // Show loading while auth is initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <LoadingScreen message="Loading..." />
      </div>
    );
  }

  // Show login page when not authenticated
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Show setup form when disconnected
  if (status === "disconnected") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-bg-primary">
        <SetupForm
          onSubmit={connect}
          error={error?.message}
        />
      </div>
    );
  }

  // Show loading while connecting
  if (status === "connecting") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <LoadingScreen message="Connecting to Home Assistant..." />
      </div>
    );
  }

  // Show error state with retry option
  if (status === "error" && error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-4 bg-bg-primary">
        <ErrorBanner
          message={error.message}
          details={error.details}
          recoverable={error.recoverable}
          onRetry={retry}
          onDismiss={clearError}
        />
        {!error.recoverable && (
          <SetupForm onSubmit={connect} error={error.message} />
        )}
      </div>
    );
  }

  // Connected - show dashboard with AppShell
  return (
    <>
      <AppShell />
      <ModalManager />
    </>
  );
}

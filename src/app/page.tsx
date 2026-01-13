"use client";

import React from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Header, StatusBar, Dashboard } from "@/components/layout";
import { SetupForm } from "@/features/connection";
import { LoadingScreen, ErrorBanner } from "@/components/ui";

export default function Home() {
  const { status, error, connect, clearError, retry } = useHomeAssistant();

  // Show setup form when disconnected
  if (status === "disconnected") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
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
      <div className="min-h-screen flex items-center justify-center">
        <LoadingScreen message="Connecting to Home Assistant..." />
      </div>
    );
  }

  // Show error state with retry option
  if (status === "error" && error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-4">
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

  // Connected - show dashboard
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <StatusBar />
      {error && (
        <div className="container mx-auto px-4 pt-4">
          <ErrorBanner
            message={error.message}
            details={error.details}
            recoverable={error.recoverable}
            onRetry={retry}
            onDismiss={clearError}
          />
        </div>
      )}
      <main className="flex-1">
        <Dashboard />
      </main>
    </div>
  );
}

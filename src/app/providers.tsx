"use client";

import React from "react";
import { AuthProvider } from "@/context/AuthContext";
import { HAProvider } from "@/context/HAContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/components/ui";
import { ThemeManager } from "@/components/ThemeManager";
import { PermissionInitializer } from "@/components/PermissionInitializer";

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <HAProvider>
            <ThemeManager />
            <PermissionInitializer />
            {children}
          </HAProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

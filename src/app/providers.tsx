"use client";

import React from "react";
import { HAProvider } from "@/context/HAContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/components/ui";

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <HAProvider>{children}</HAProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

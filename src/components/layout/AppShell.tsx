"use client";

import React from "react";
import { Sidebar } from "./Sidebar";
import { MainContent } from "./MainContent";
import { SidebarProvider } from "@/context/SidebarContext";

export function AppShell() {
  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-bg-primary">
          <MainContent />
        </main>
      </div>
    </SidebarProvider>
  );
}

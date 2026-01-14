"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils/cn";
import {
  Home,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Settings,
  LogOut,
} from "lucide-react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { SidebarNav } from "./SidebarNav";

export function Sidebar() {
  const { collapsed, toggleCollapsed } = useSidebar();
  const { theme, toggle: toggleTheme } = useTheme();
  const { disconnect, status } = useHomeAssistant();

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-bg-card border-r border-border transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10">
              <Home className="w-4 h-4 text-accent" />
            </div>
            <span className="font-semibold text-text-primary">HA Dashboard</span>
          </div>
        )}
        {collapsed && (
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10 mx-auto">
            <Home className="w-4 h-4 text-accent" />
          </div>
        )}
        {!collapsed && (
          <button
            onClick={toggleCollapsed}
            className="p-1.5 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
            title="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <button
          onClick={toggleCollapsed}
          className="p-2 mx-auto mt-2 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
          title="Expand sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-2">
        <SidebarNav />
      </div>

      {/* Footer */}
      <div className="border-t border-border p-2">
        <div className={cn("flex", collapsed ? "flex-col gap-2" : "justify-between")}>
          <button
            onClick={toggleTheme}
            className={cn(
              "p-2 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors",
              collapsed && "mx-auto"
            )}
            title={theme === "light" ? "Dark mode" : "Light mode"}
          >
            {theme === "light" ? (
              <Moon className="w-5 h-5" />
            ) : (
              <Sun className="w-5 h-5" />
            )}
          </button>

          {status === "connected" && (
            <button
              onClick={disconnect}
              className={cn(
                "p-2 rounded-lg text-text-secondary hover:bg-red-500/10 hover:text-red-500 transition-colors",
                collapsed && "mx-auto"
              )}
              title="Disconnect"
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

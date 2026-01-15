"use client";

import React, { useEffect, useRef } from "react";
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
import { useAuth } from "@/context/AuthContext";
import { SidebarNav } from "./SidebarNav";
import {
  NotificationBadge,
  NotificationPanel,
  useNotificationsStore,
} from "@/features/notifications";

export function Sidebar() {
  const { collapsed, toggleCollapsed, activeSection, setActiveSection } = useSidebar();
  const { theme, toggle: toggleTheme } = useTheme();
  const { disconnect, status, connection } = useHomeAssistant();
  const { logout } = useAuth();

  // Notification store actions
  const fetchNotifications = useNotificationsStore((state) => state.fetchNotifications);
  const subscribeToUpdates = useNotificationsStore((state) => state.subscribeToUpdates);
  const togglePanel = useNotificationsStore((state) => state.togglePanel);
  const isPanelOpen = useNotificationsStore((state) => state.isPanelOpen);

  // Track subscription cleanup
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Initialize notifications when connected
  useEffect(() => {
    if (connection && status === "connected") {
      // Fetch existing notifications
      fetchNotifications(connection);

      // Subscribe to real-time updates
      unsubscribeRef.current = subscribeToUpdates(connection);
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [connection, status, fetchNotifications, subscribeToUpdates]);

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
          <div className={cn("flex", collapsed ? "flex-col gap-2" : "gap-1")}>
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

            <NotificationBadge
              onClick={togglePanel}
              collapsed={collapsed}
              active={isPanelOpen}
            />

            <button
              onClick={() => setActiveSection("settings")}
              className={cn(
                "p-2 rounded-lg transition-colors",
                activeSection === "settings"
                  ? "bg-accent/10 text-accent"
                  : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary",
                collapsed && "mx-auto"
              )}
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={() => {
              if (status === "connected") {
                disconnect();
              }
              logout();
            }}
            className={cn(
              "p-2 rounded-lg text-text-secondary hover:bg-red-500/10 hover:text-red-500 transition-colors",
              collapsed && "mx-auto"
            )}
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Notification Panel */}
      <NotificationPanel />
    </aside>
  );
}

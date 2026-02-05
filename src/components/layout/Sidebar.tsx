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
  X,
} from "lucide-react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useAuth } from "@/context/AuthContext";
import { SidebarNav } from "./SidebarNav";
import {
  NotificationBadge,
  NotificationPanel,
  useNotificationsStore,
} from "@/features/notifications";
import { useSiteTitle, useSiteIcon } from "@/stores/siteSettingsStore";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { FALLBACK_ICONS, getIconPathSync } from "@/lib/utils/iconUtils";
import { useIsMobile } from "@/hooks/useMediaQuery";

export function Sidebar() {
  const {
    collapsed,
    toggleCollapsed,
    activeSection,
    setActiveSection,
    mobileMenuOpen,
    closeMobileMenu,
  } = useSidebar();
  const { theme, toggle: toggleTheme } = useTheme();
  const { disconnect, status, connection } = useHomeAssistant();
  const { logout } = useAuth();
  const siteTitle = useSiteTitle();
  const siteIcon = useSiteIcon();
  const isMobile = useIsMobile();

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

  // Close mobile menu when clicking outside or pressing escape
  useEffect(() => {
    if (!isMobile || !mobileMenuOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileMenu();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isMobile, mobileMenuOpen, closeMobileMenu]);

  // Determine if sidebar should show (desktop: always, mobile: only when menu open)
  const shouldShow = !isMobile || mobileMenuOpen;
  // On mobile, always show expanded; on desktop, use collapsed state
  const isCollapsed = isMobile ? false : collapsed;

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isMobile && mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "flex flex-col h-screen bg-white/70 dark:bg-black/20 backdrop-blur-[20px] border-r border-transparent transition-all duration-300 z-50",
          // Mobile: Full-screen drawer
          "fixed md:relative",
          "inset-y-0 left-0",
          // Width: Mobile = 72 (288px), Tablet = 16 (64px), Desktop = 64/16
          isMobile ? "w-72" : (isCollapsed ? "w-16" : "w-64"),
          // Mobile: slide in/out
          isMobile && !mobileMenuOpen && "-translate-x-full",
          isMobile && mobileMenuOpen && "translate-x-0",
          // Safe area for iOS
          "safe-area-top"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
          {(!isCollapsed || isMobile) && (
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10">
                <MdiIcon path={getIconPathSync(siteIcon || "mdi:home") || FALLBACK_ICONS.home} className="w-4 h-4 text-accent" />
              </div>
              <span className="font-semibold text-text-primary">{siteTitle || "HA Dashboard"}</span>
            </div>
          )}
          {isCollapsed && !isMobile && (
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10 mx-auto">
              <MdiIcon path={getIconPathSync(siteIcon || "mdi:home") || FALLBACK_ICONS.home} className="w-4 h-4 text-accent" />
            </div>
          )}
          {/* Desktop: Collapse button */}
          {!isCollapsed && !isMobile && (
            <button
              onClick={toggleCollapsed}
              className="p-1.5 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
              title="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {/* Mobile: Close button */}
          {isMobile && (
            <button
              onClick={closeMobileMenu}
              className="p-1.5 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
              title="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed (desktop only) */}
        {isCollapsed && !isMobile && (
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
        <div className={cn(
          "p-2 bg-black/[0.02] dark:bg-white/[0.02]",
          isMobile && "safe-area-bottom"
        )}>
          <div className={cn("flex", isCollapsed && !isMobile ? "flex-col gap-2" : "justify-between")}>
            <div className={cn("flex", isCollapsed && !isMobile ? "flex-col gap-2" : "gap-1")}>
              <button
                onClick={toggleTheme}
                className={cn(
                  "p-2 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors",
                  isCollapsed && !isMobile && "mx-auto"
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
                collapsed={isCollapsed && !isMobile}
                active={isPanelOpen}
              />

              <button
                onClick={() => {
                  setActiveSection("settings");
                  if (isMobile) closeMobileMenu();
                }}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  activeSection === "settings"
                    ? "bg-accent/10 text-accent"
                    : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary",
                  isCollapsed && !isMobile && "mx-auto"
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
                isCollapsed && !isMobile && "mx-auto"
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
    </>
  );
}

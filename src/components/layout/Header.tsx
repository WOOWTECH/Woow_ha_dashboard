"use client";

import React from "react";
import { useTheme } from "@/context/ThemeContext";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Home, Sun, Moon, Settings, LogOut, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useSiteTitle, useSiteIcon } from "@/stores/siteSettingsStore";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { FALLBACK_ICONS, getIconPathSync } from "@/lib/utils/iconUtils";

interface HeaderProps {
  onSettingsClick?: () => void;
}

export function Header({ onSettingsClick }: HeaderProps) {
  const { theme, toggle } = useTheme();
  const { status, disconnect } = useHomeAssistant();
  const siteTitle = useSiteTitle();
  const siteIcon = useSiteIcon();

  const isConnected = status === "connected";

  return (
    <header className="sticky top-0 z-40 bg-black/[0.02] dark:bg-white/[0.02] backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10">
              <MdiIcon path={getIconPathSync(siteIcon || "mdi:home") || FALLBACK_ICONS.home} className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="font-semibold text-text-primary">{siteTitle || "HA Dashboard"}</h1>
              <div className="flex items-center gap-1.5">
                {isConnected ? (
                  <>
                    <Wifi className="w-3 h-3 text-green-500" />
                    <span className="text-xs text-green-500">Connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3 text-text-secondary" />
                    <span className="text-xs text-text-secondary">Disconnected</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggle}
              className={cn(
                "p-2 rounded-lg transition-colors",
                "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
              )}
              title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {theme === "light" ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </button>

            {/* Settings */}
            {onSettingsClick && (
              <button
                onClick={onSettingsClick}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
                )}
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}

            {/* Disconnect */}
            {isConnected && (
              <button
                onClick={disconnect}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  "text-text-secondary hover:text-red-500 hover:bg-red-500/10"
                )}
                title="Disconnect"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

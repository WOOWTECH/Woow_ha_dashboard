"use client";

import React from "react";
import { Menu, X, Bell, Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useSiteSettings } from "@/stores/siteSettingsStore";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { FALLBACK_ICONS, getIconPathSync } from "@/lib/utils/iconUtils";

interface MobileHeaderProps {
  isMenuOpen: boolean;
  onMenuToggle: () => void;
  title?: string;
}

export function MobileHeader({ isMenuOpen, onMenuToggle, title }: MobileHeaderProps) {
  const siteTitle = useSiteSettings((state) => state.siteTitle);
  const siteIcon = useSiteSettings((state) => state.siteIcon);
  const primaryColor = useSiteSettings((state) => state.primaryColor);

  return (
    <header
      className={cn(
        "md:hidden fixed top-0 inset-x-0 z-40",
        "h-14 px-4",
        "bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl",
        "border-b border-black/[0.05] dark:border-white/[0.05]",
        "safe-area-top",
        "flex items-center justify-between"
      )}
    >
      {/* Left: Menu Toggle */}
      <button
        onClick={onMenuToggle}
        className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center",
          "bg-black/[0.03] dark:bg-white/[0.05]",
          "hover:bg-black/[0.06] dark:hover:bg-white/[0.08]",
          "active:scale-95 transition-all"
        )}
        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
      >
        {isMenuOpen ? (
          <X className="w-5 h-5 text-text-primary" />
        ) : (
          <Menu className="w-5 h-5 text-text-primary" />
        )}
      </button>

      {/* Center: Logo & Title */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: primaryColor }}
        >
          <MdiIcon
            path={getIconPathSync(siteIcon || "mdi:home") || FALLBACK_ICONS.home}
            className="w-4 h-4 text-white"
          />
        </div>
        <span className="font-semibold text-text-primary truncate max-w-[140px]">
          {title || siteTitle || "HA Dashboard"}
        </span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1">
        <button
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            "hover:bg-black/[0.03] dark:hover:bg-white/[0.05]",
            "active:scale-95 transition-all"
          )}
          aria-label="Search"
        >
          <Search className="w-5 h-5 text-text-secondary" />
        </button>
        <button
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center relative",
            "hover:bg-black/[0.03] dark:hover:bg-white/[0.05]",
            "active:scale-95 transition-all"
          )}
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5 text-text-secondary" />
          {/* Notification badge */}
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />
        </button>
      </div>
    </header>
  );
}

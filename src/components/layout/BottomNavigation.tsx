"use client";

import React from "react";
import {
  LayoutDashboard,
  Grid3X3,
  Sliders,
  Clock,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useSiteSettings } from "@/stores/siteSettingsStore";

export type NavSection = "dashboard" | "space" | "control" | "timeline" | "settings";

interface BottomNavigationProps {
  activeSection: NavSection;
  onSectionChange: (section: NavSection) => void;
}

const navItems: { id: NavSection; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Home", icon: LayoutDashboard },
  { id: "space", label: "Spaces", icon: Grid3X3 },
  { id: "control", label: "Control", icon: Sliders },
  { id: "timeline", label: "Activity", icon: Clock },
  { id: "settings", label: "Settings", icon: Settings },
];

export function BottomNavigation({ activeSection, onSectionChange }: BottomNavigationProps) {
  const primaryColor = useSiteSettings((state) => state.primaryColor);

  return (
    <nav
      className={cn(
        "md:hidden fixed bottom-0 inset-x-0 z-40",
        "h-16 px-2",
        "bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl",
        "border-t border-black/[0.05] dark:border-white/[0.05]",
        "safe-area-bottom",
        "flex items-center justify-around"
      )}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;

        return (
          <button
            key={item.id}
            onClick={() => onSectionChange(item.id)}
            className={cn(
              "flex flex-col items-center justify-center gap-1",
              "w-16 h-14 rounded-2xl",
              "transition-all duration-200",
              isActive
                ? "bg-accent/10"
                : "hover:bg-black/[0.03] dark:hover:bg-white/[0.05]",
              "active:scale-95"
            )}
            style={isActive ? { backgroundColor: `${primaryColor}15` } : undefined}
          >
            <Icon
              className={cn(
                "w-5 h-5 transition-colors",
                isActive ? "text-accent" : "text-text-secondary"
              )}
              style={isActive ? { color: primaryColor } : undefined}
            />
            <span
              className={cn(
                "text-[10px] font-medium transition-colors",
                isActive ? "text-accent" : "text-text-secondary"
              )}
              style={isActive ? { color: primaryColor } : undefined}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

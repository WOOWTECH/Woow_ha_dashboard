"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Home,
  Activity,
  FileText,
  TrendingUp,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  ChevronLeft,
  LucideIcon,
} from "lucide-react";

interface NavItem {
  icon: LucideIcon;
  label: string;
  href: string;
  badge?: number;
  active?: boolean;
}

interface WoowSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  activeItem?: string;
  onNavigate?: (href: string) => void;
  userName?: string;
  userAvatar?: string;
  notificationCount?: number;
  navItems?: NavItem[];
}

const defaultNavItems: NavItem[] = [
  { icon: Home, label: "Home", href: "/dashboard" },
  { icon: Activity, label: "Activity", href: "/activity" },
  { icon: FileText, label: "Records", href: "/records" },
  { icon: TrendingUp, label: "Growth", href: "/growth" },
  { icon: BarChart3, label: "Analytics", href: "/analytics" },
];

export function WoowSidebar({
  collapsed = false,
  onToggle,
  activeItem = "/dashboard",
  onNavigate,
  userName = "User",
  userAvatar,
  notificationCount = 0,
  navItems = defaultNavItems,
}: WoowSidebarProps) {
  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen text-white flex flex-col z-50",
        "bg-gradient-to-b from-[#4CAF50] via-[#43A047] to-[#388E3C]",
        "transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        "shadow-[4px_0_20px_rgba(0,0,0,0.1)]",
        collapsed ? "w-16" : "w-16"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-center h-16 bg-black/[0.03] dark:bg-white/[0.03]">
        <div className="w-10 h-10 rounded-[12px] bg-white/20 backdrop-blur-sm flex items-center justify-center font-bold text-lg font-['Outfit',system-ui,sans-serif] transition-transform duration-300 hover:scale-110 hover:rotate-3 cursor-pointer">
          W
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeItem === item.href;

          return (
            <button
              key={item.href}
              onClick={() => onNavigate?.(item.href)}
              className={cn(
                "w-full flex items-center justify-center h-12 rounded-[14px] relative group",
                "transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                "woow-animate-ready woow-animate-slide-down",
                isActive
                  ? "bg-white/25 shadow-[0_0_0_2px_rgba(255,255,255,0.3),inset_0_1px_0_rgba(255,255,255,0.2)]"
                  : "hover:bg-white/15 hover:scale-105 active:scale-95"
              )}
              style={{ animationDelay: `${index * 50}ms` }}
              title={item.label}
            >
              <Icon className={cn(
                "w-5 h-5 transition-transform duration-300",
                "group-hover:scale-110",
                isActive && "drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              )} />
              {item.badge && item.badge > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center animate-pulse">
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              )}
              {/* Tooltip with slide animation */}
              <div className={cn(
                "absolute left-full ml-3 px-3 py-1.5 bg-gray-900/95 backdrop-blur-sm text-white text-xs rounded-lg",
                "opacity-0 translate-x-[-8px] scale-95",
                "group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100",
                "transition-all duration-200 ease-out",
                "whitespace-nowrap pointer-events-none shadow-lg",
                "font-['DM_Sans',system-ui,sans-serif] font-medium"
              )}>
                {item.label}
                {/* Tooltip arrow */}
                <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-gray-900/95" />
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="py-4 px-2 space-y-1 bg-black/[0.03] dark:bg-white/[0.03]">
        {/* Settings */}
        <button
          onClick={() => onNavigate?.("/settings")}
          className={cn(
            "w-full flex items-center justify-center h-12 rounded-[14px] transition-all duration-200 group",
            activeItem === "/settings"
              ? "bg-white/25"
              : "hover:bg-white/15"
          )}
          title="Settings"
        >
          <Settings className="w-5 h-5" />
          <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Settings
          </div>
        </button>

        {/* Notifications */}
        <button
          onClick={() => onNavigate?.("/notifications")}
          className="w-full flex items-center justify-center h-12 rounded-[14px] transition-all duration-200 hover:bg-white/15 relative group"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 w-5 h-5 bg-amber-400 rounded-full text-[10px] flex items-center justify-center text-gray-900 font-bold">
              {notificationCount > 99 ? "99" : notificationCount}
            </span>
          )}
          <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Notifications
          </div>
        </button>

        {/* User Avatar */}
        <button
          onClick={() => onNavigate?.("/profile")}
          className="w-full flex items-center justify-center h-12 rounded-[14px] transition-all duration-200 hover:bg-white/15 group"
          title={userName}
        >
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName}
              className="w-8 h-8 rounded-full object-cover border-2 border-white/30"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            {userName}
          </div>
        </button>
      </div>
    </aside>
  );
}

// Horizontal Tab Navigation (for pages like Activity)
interface TabItem {
  label: string;
  value: string;
  active?: boolean;
}

interface WoowTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (value: string) => void;
  className?: string;
}

export function WoowTabs({ tabs, activeTab, onTabChange, className }: WoowTabsProps) {
  return (
    <div className={cn(
      "flex items-center gap-1 p-1.5 rounded-[18px]",
      "bg-white/60 backdrop-blur-md border border-transparent",
      "shadow-[0_4px_20px_rgba(0,0,0,0.04)]",
      className
    )}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onTabChange(tab.value)}
          className={cn(
            "px-5 py-2 rounded-[12px] text-sm font-medium relative overflow-hidden",
            "font-['Outfit',system-ui,sans-serif]",
            "transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
            activeTab === tab.value
              ? [
                  "bg-white text-[#212121]",
                  "shadow-[0_2px_10px_rgba(0,0,0,0.08)]",
                  "scale-[1.02]",
                ].join(" ")
              : [
                  "text-[#646262]",
                  "hover:text-[#212121] hover:bg-white/60",
                  "active:scale-95",
                ].join(" ")
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

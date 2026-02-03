"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";

export type SidebarSection =
  | "dashboard"
  | "space"
  | "control"
  | "planner"
  | "settings";

export type SpaceTab = "areas" | "devices" | "entities" | "labels" | "history" | "activity";
export type ControlTab = "automations" | "scripts" | "scenes" | "blueprints";
export type PlannerTab = "calendar" | "todo";
export type SidebarTab = SpaceTab | ControlTab | PlannerTab;

interface SidebarState {
  collapsed: boolean;
  activeSection: SidebarSection;
  activeTab: SidebarTab | null;
  showOverview: boolean;
  activeItemId: string | null; // Selected area/domain/device id within a tab view
  expandedSections: Set<string>;
  // Mobile-specific state
  mobileMenuOpen: boolean;
}

interface SidebarContextValue extends SidebarState {
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
  setActiveSection: (section: SidebarSection) => void;
  setActiveTab: (tab: SidebarTab | null) => void;
  setShowOverview: (show: boolean) => void;
  navigateToTab: (section: SidebarSection, tab: SidebarTab) => void;
  navigateToTabWithItem: (section: SidebarSection, tab: SidebarTab, itemId: string | null) => void;
  navigateToOverview: (section: SidebarSection) => void;
  setActiveItemId: (itemId: string | null) => void;
  setActiveItem: (section: SidebarSection, itemId: string | null) => void;
  toggleSection: (sectionId: string) => void;
  isExpanded: (sectionId: string) => boolean;
  // Mobile-specific actions
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

const SIDEBAR_COLLAPSED_KEY = "ha_dashboard_sidebar_collapsed";

interface SidebarProviderProps {
  children: React.ReactNode;
}

export function SidebarProvider({ children }: SidebarProviderProps) {
  const [collapsed, setCollapsedState] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
  });
  const [activeSection, setActiveSectionState] = useState<SidebarSection>("dashboard");
  const [activeTab, setActiveTabState] = useState<SidebarTab | null>(null);
  const [showOverview, setShowOverviewState] = useState(true);
  const [activeItemId, setActiveItemIdState] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["space", "control"])
  );
  const [mobileMenuOpen, setMobileMenuOpenState] = useState(false);

  const setCollapsed = useCallback((value: boolean) => {
    setCollapsedState(value);
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(value));
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsedState((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      return next;
    });
  }, []);

  const setActiveSection = useCallback((section: SidebarSection) => {
    setActiveSectionState(section);
    setActiveTabState(null);
    setShowOverviewState(true);
    setActiveItemIdState(null);
    // Auto-expand the section
    setExpandedSections((prev) => new Set([...prev, section]));
  }, []);

  const setActiveTab = useCallback((tab: SidebarTab | null) => {
    setActiveTabState(tab);
    if (tab) {
      setShowOverviewState(false);
    }
  }, []);

  const setShowOverview = useCallback((show: boolean) => {
    setShowOverviewState(show);
    if (show) {
      setActiveTabState(null);
    }
  }, []);

  const navigateToTab = useCallback((section: SidebarSection, tab: SidebarTab) => {
    setActiveSectionState(section);
    setActiveTabState(tab);
    setShowOverviewState(false);
    setActiveItemIdState(null);
  }, []);

  const navigateToTabWithItem = useCallback((section: SidebarSection, tab: SidebarTab, itemId: string | null) => {
    setActiveSectionState(section);
    setActiveTabState(tab);
    setShowOverviewState(false);
    setActiveItemIdState(itemId);
  }, []);

  const navigateToOverview = useCallback((section: SidebarSection) => {
    setActiveSectionState(section);
    setActiveTabState(null);
    setShowOverviewState(true);
    setActiveItemIdState(null);
  }, []);

  const setActiveItemId = useCallback((itemId: string | null) => {
    setActiveItemIdState(itemId);
  }, []);

  const setActiveItem = useCallback((section: SidebarSection, itemId: string | null) => {
    setActiveSectionState(section);
    setActiveItemIdState(itemId);
    setExpandedSections((prev) => new Set([...prev, section]));
  }, []);

  const toggleSection = useCallback((sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  }, []);

  const isExpanded = useCallback(
    (sectionId: string) => expandedSections.has(sectionId),
    [expandedSections]
  );

  // Mobile menu actions
  const setMobileMenuOpen = useCallback((open: boolean) => {
    setMobileMenuOpenState(open);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpenState((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpenState(false);
  }, []);

  const value: SidebarContextValue = {
    collapsed,
    activeSection,
    activeTab,
    showOverview,
    activeItemId,
    expandedSections,
    mobileMenuOpen,
    setCollapsed,
    toggleCollapsed,
    setActiveSection,
    setActiveTab,
    setShowOverview,
    navigateToTab,
    navigateToTabWithItem,
    navigateToOverview,
    setActiveItemId,
    setActiveItem,
    toggleSection,
    isExpanded,
    setMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
  };

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}

"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";

export type SidebarSection =
  | "areas"
  | "devices"
  | "entities"
  | "scenes"
  | "scripts"
  | "automations"
  | "calendar"
  | "todo"
  | "history"
  | "activity";

interface SidebarState {
  collapsed: boolean;
  activeSection: SidebarSection;
  activeItemId: string | null; // Selected area/domain/device id
  expandedSections: Set<string>;
}

interface SidebarContextValue extends SidebarState {
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
  setActiveSection: (section: SidebarSection) => void;
  setActiveItemId: (itemId: string | null) => void;
  setActiveItem: (section: SidebarSection, itemId: string | null) => void;
  toggleSection: (sectionId: string) => void;
  isExpanded: (sectionId: string) => boolean;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

const SIDEBAR_COLLAPSED_KEY = "ha_dashboard_sidebar_collapsed";

interface SidebarProviderProps {
  children: React.ReactNode;
}

export function SidebarProvider({ children }: SidebarProviderProps) {
  const [collapsed, setCollapsedState] = useState(false);
  const [activeSection, setActiveSectionState] = useState<SidebarSection>("areas");
  const [activeItemId, setActiveItemIdState] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["areas", "entities"])
  );

  // Load collapsed state from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (stored === "true") {
      setCollapsedState(true);
    }
  }, []);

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
    setActiveItemIdState(null);
    // Auto-expand the section
    setExpandedSections((prev) => new Set([...prev, section]));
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

  const value: SidebarContextValue = {
    collapsed,
    activeSection,
    activeItemId,
    expandedSections,
    setCollapsed,
    toggleCollapsed,
    setActiveSection,
    setActiveItemId,
    setActiveItem,
    toggleSection,
    isExpanded,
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

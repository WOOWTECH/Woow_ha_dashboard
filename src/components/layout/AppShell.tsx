"use client";

import React from "react";
import { Sidebar } from "./Sidebar";
import { MainContent } from "./MainContent";
import { MobileHeader } from "./MobileHeader";
import { BottomNavigation, NavSection } from "./BottomNavigation";
import { SidebarProvider, useSidebar, SidebarSection } from "@/context/SidebarContext";
import { useIsMobile } from "@/hooks/useMediaQuery";

function AppShellContent() {
  const isMobile = useIsMobile();
  const {
    mobileMenuOpen,
    toggleMobileMenu,
    activeSection,
    setActiveSection,
  } = useSidebar();

  // Map sidebar sections to bottom nav sections
  const handleNavChange = (section: NavSection) => {
    // Map "timeline" to the correct sidebar section
    setActiveSection(section as SidebarSection);
  };

  // Get current nav section (handle planner -> timeline mapping for bottom nav)
  const currentNavSection: NavSection =
    activeSection === "planner" ? "timeline" : (activeSection as NavSection);

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Global Ambient Background - Fixed to screen */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#6183FC]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#F97316]/10 rounded-full blur-[120px]" />
      </div>

      {/* Mobile Header */}
      {isMobile && (
        <MobileHeader
          isMenuOpen={mobileMenuOpen}
          onMenuToggle={toggleMobileMenu}
        />
      )}

      {/* Layout Container */}
      <div className="flex w-full h-full z-10 relative">
        {/* Sidebar - hidden on mobile by default, shown as drawer when menu is open */}
        <Sidebar />

        <main className="flex-1 relative overflow-hidden">
          {/* Scrollable Content Layer */}
          <div
            className={`
              absolute inset-0 overflow-y-auto z-10
              bg-white/50 dark:bg-black/30 backdrop-blur-sm
              p-4 sm:p-6
              ${isMobile ? "pt-[72px] pb-20" : ""}
            `}
          >
            <MainContent />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <BottomNavigation
          activeSection={currentNavSection}
          onSectionChange={handleNavChange}
        />
      )}
    </div>
  );
}

export function AppShell() {
  return (
    <SidebarProvider>
      <AppShellContent />
    </SidebarProvider>
  );
}

"use client";

import React from "react";
import {
  WoowLayout,
  WoowSidebar,
  GlassCard,
  GlassCardTitle,
  WoowSwitch,
  ThemeToggle,
  SettingsSection,
  SettingsRow,
  WoowSelect,
  WoowButton,
} from "@/components/woowtech";
import {
  Palette,
  Bell,
  Globe,
  User,
  Building,
  Users,
  Home,
  Tags,
  MapPin,
  ChevronRight,
  Settings,
} from "lucide-react";

const settingsNav = [
  { icon: User, label: "Profile", href: "/settings/profile" },
  { icon: Building, label: "Site & Connection", href: "/settings/site" },
  { icon: Users, label: "Users", href: "/settings/users" },
  { icon: Home, label: "Home Assistant", href: "/settings/ha" },
  { icon: Tags, label: "Labels", href: "/settings/labels" },
  { icon: MapPin, label: "Areas", href: "/settings/areas" },
];

interface SettingsPageProps {
  onNavigate?: (path: string) => void;
}

export function SettingsPage({ onNavigate }: SettingsPageProps) {
  const [activeNav, setActiveNav] = React.useState("/settings");
  const [activeSettingsNav, setActiveSettingsNav] = React.useState("/settings/profile");
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [notifications, setNotifications] = React.useState(true);
  const [language, setLanguage] = React.useState("en");

  const handleNavigate = (path: string) => {
    setActiveNav(path);
    onNavigate?.(path);
  };

  return (
    <WoowLayout
      sidebar={
        <WoowSidebar
          activeItem={activeNav}
          onNavigate={handleNavigate}
          userName="Admin"
          notificationCount={1}
        />
      }
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Navigation Sidebar */}
          <div className="lg:col-span-1">
            <GlassCard padding="md">
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200/50">
                <Settings className="w-5 h-5 text-[#6183FC]" />
                <GlassCardTitle size="lg">Settings</GlassCardTitle>
              </div>
              <nav className="space-y-1">
                {settingsNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSettingsNav === item.href;

                  return (
                    <button
                      key={item.href}
                      onClick={() => setActiveSettingsNav(item.href)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-[20px] text-left transition-all duration-200 ${
                        isActive
                          ? "bg-[#6183FC]/10 text-[#6183FC] border border-[#6183FC]/20 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                          : "text-[#646262] hover:bg-white/60 hover:text-[#212121] hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-transparent"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-medium text-sm">{item.label}</span>
                      <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
                    </button>
                  );
                })}
              </nav>
            </GlassCard>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            <GlassCard padding="lg">
              <GlassCardTitle size="xl" className="mb-2">Profile Settings</GlassCardTitle>

              {/* Appearance Section */}
              <SettingsSection
                icon={<Palette className="w-4 h-4" />}
                title="Appearance"
                description="Customize how the dashboard looks"
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#212121] mb-3">
                      Theme
                    </label>
                    <ThemeToggle theme={theme} onChange={setTheme} />
                  </div>
                </div>
              </SettingsSection>

              {/* Notifications Section */}
              <SettingsSection
                icon={<Bell className="w-4 h-4" />}
                title="Notifications"
                description="Manage notification preferences"
              >
                <SettingsRow
                  title="Enable notifications"
                  description="Receive alerts for important events"
                >
                  <WoowSwitch
                    checked={notifications}
                    onChange={setNotifications}
                  />
                </SettingsRow>
              </SettingsSection>

              {/* Language Section */}
              <SettingsSection
                icon={<Globe className="w-4 h-4" />}
                title="Language & Region"
                description="Set your preferred language and region"
              >
                <div className="max-w-xs">
                  <WoowSelect
                    label="Language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    options={[
                      { value: "en", label: "English" },
                      { value: "zh-TW", label: "繁體中文" },
                      { value: "zh-CN", label: "简体中文" },
                      { value: "ja", label: "日本語" },
                      { value: "ko", label: "한국어" },
                    ]}
                  />
                </div>
              </SettingsSection>

              {/* Save Button */}
              <div className="mt-8 flex justify-end">
                <WoowButton>Save Changes</WoowButton>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </WoowLayout>
  );
}

export default SettingsPage;

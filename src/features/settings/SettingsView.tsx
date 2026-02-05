"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils/cn";
import {
  Settings,
  User,
  Users,
  Server,
  ChevronRight,
  Sun,
  Moon,
  Palette,
  Globe,
  Shield,
  Bell,
  Database,
  RefreshCw,
  Check,
  ExternalLink,
  Home,
  MapPin,
  Ruler,
  Clock,
  DollarSign,
  Languages,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Copy,
  Wifi,
  WifiOff,
  Rocket,
  Tag,
  Type,
  Sparkles,
} from "lucide-react";
import { useSiteSettings, PRESET_COLORS } from "@/stores/siteSettingsStore";
import { UsersView } from "./users";
import { LabelsSettings } from "./labels";
import { AreasSettings } from "./areas";
import { PermissionManager } from "./permissions";
import { MdiIconPicker } from "@/components/ui/MdiIconPicker";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { FALLBACK_ICONS, getIconPathSync } from "@/lib/utils/iconUtils";
import { useIsMobile } from "@/hooks/useMediaQuery";

type SettingsTab = "profile" | "site" | "users" | "ha-config" | "labels" | "areas" | "permissions";

const settingsTabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "site", label: "Site", icon: Server },
  { id: "users", label: "Users", icon: Users },
  { id: "ha-config", label: "HA Config", icon: Home },
  { id: "labels", label: "Labels", icon: Tag },
  { id: "areas", label: "Areas", icon: MapPin },
  { id: "permissions", label: "Permissions", icon: Shield },
];

export function SettingsView() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const isMobile = useIsMobile();

  return (
    <div className={cn(
      "flex h-full",
      isMobile ? "flex-col p-0" : "flex-row gap-6 p-6"
    )}>
      {/* Mobile: Horizontal scrolling tabs */}
      {isMobile && (
        <div className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.05]">
          <div className="flex items-center gap-1 p-3 overflow-x-auto scrollbar-hide">
            {settingsTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all",
                    "text-sm font-medium min-h-[44px]",
                    isActive
                      ? "bg-accent text-white shadow-md"
                      : "bg-black/[0.03] dark:bg-white/[0.05] text-text-secondary hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Desktop: Settings Sidebar Card */}
      {!isMobile && (
        <div className="w-72 flex-shrink-0">
          <div className="rounded-[20px] bg-white/70 dark:bg-slate-900/60 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-transparent overflow-hidden">
            {/* Card Header */}
            <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02] border-b border-black/[0.03] dark:border-white/[0.03]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Settings className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-text-primary">Settings</h1>
                  <p className="text-xs text-text-secondary">Configure your dashboard</p>
                </div>
              </div>
            </div>

            {/* Navigation List */}
            <nav className="p-3 space-y-1">
              <SettingsNavItem
                icon={<User className="w-4 h-4" />}
                label="Profile"
                active={activeTab === "profile"}
                onClick={() => setActiveTab("profile")}
              />
              <SettingsNavItem
                icon={<Server className="w-4 h-4" />}
                label="Site & Connection"
                active={activeTab === "site"}
                onClick={() => setActiveTab("site")}
              />
              <SettingsNavItem
                icon={<Users className="w-4 h-4" />}
                label="Users"
                active={activeTab === "users"}
                onClick={() => setActiveTab("users")}
              />
              <SettingsNavItem
                icon={<Home className="w-4 h-4" />}
                label="Home Assistant"
                active={activeTab === "ha-config"}
                onClick={() => setActiveTab("ha-config")}
              />
              <SettingsNavItem
                icon={<Tag className="w-4 h-4" />}
                label="Labels"
                active={activeTab === "labels"}
                onClick={() => setActiveTab("labels")}
              />
              <SettingsNavItem
                icon={<MapPin className="w-4 h-4" />}
                label="Areas"
                active={activeTab === "areas"}
                onClick={() => setActiveTab("areas")}
              />
              <SettingsNavItem
                icon={<Shield className="w-4 h-4" />}
                label="Permissions"
                active={activeTab === "permissions"}
                onClick={() => setActiveTab("permissions")}
              />
            </nav>
          </div>
        </div>
      )}

      {/* Settings Content Card */}
      <div className="flex-1 min-w-0">
        <div className={cn(
          "h-full overflow-hidden",
          !isMobile && "rounded-[20px] bg-white/70 dark:bg-slate-900/60 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-transparent"
        )}>
          <div className="h-full overflow-y-auto">
            {activeTab === "profile" && <ProfileSettings />}
            {activeTab === "site" && <SiteSettings />}
            {activeTab === "users" && <UsersView />}
            {activeTab === "ha-config" && <HAConfigSettings />}
            {activeTab === "labels" && <LabelsSettings />}
            {activeTab === "areas" && <AreasSettings />}
            {activeTab === "permissions" && <PermissionManager />}
          </div>
        </div>
      </div>
    </div>
  );
}

interface SettingsNavItemProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

function SettingsNavItem({ icon, label, active, onClick }: SettingsNavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-[20px] transition-all",
        active
          ? "bg-accent/10 text-accent border border-accent/20 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
          : "text-text-secondary hover:bg-white/60 dark:hover:bg-slate-800/60 hover:text-text-primary hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-transparent"
      )}
    >
      {icon}
      <span className="flex-1 text-left text-sm font-medium">{label}</span>
      <ChevronRight className={cn("w-4 h-4 transition-transform", active && "rotate-90")} />
    </button>
  );
}

function ProfileSettings() {
  const { theme, setTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  return (
    <div className="p-6 max-w-2xl">
      <h2 className="text-lg font-semibold text-text-primary mb-6">Profile Settings</h2>

      {/* Theme Section */}
      <SettingsSection
        icon={<Palette className="w-5 h-5" />}
        title="Appearance"
        description="Customize how the dashboard looks"
      >
        <div className="space-y-3">
          <p className="text-sm text-text-secondary mb-3">Theme</p>
          <div className="grid grid-cols-2 gap-3">
            <ThemeOption
              icon={<Sun className="w-5 h-5" />}
              label="Light"
              active={theme === "light"}
              onClick={() => setTheme("light")}
            />
            <ThemeOption
              icon={<Moon className="w-5 h-5" />}
              label="Dark"
              active={theme === "dark"}
              onClick={() => setTheme("dark")}
            />
          </div>
        </div>
      </SettingsSection>

      {/* Notifications Section */}
      <SettingsSection
        icon={<Bell className="w-5 h-5" />}
        title="Notifications"
        description="Manage notification preferences"
      >
        <SettingsToggle
          label="Enable notifications"
          description="Receive alerts for important events"
          checked={notificationsEnabled}
          onChange={setNotificationsEnabled}
        />
      </SettingsSection>

      {/* Language Section */}
      <SettingsSection
        icon={<Globe className="w-5 h-5" />}
        title="Language & Region"
        description="Set your preferred language and region"
      >
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Language</label>
            <select
              className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
              defaultValue="en"
            >
              <option value="en">English</option>
              <option value="zh">中文</option>
              <option value="ja">日本語</option>
              <option value="ko">한국어</option>
            </select>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}

function SiteSettings() {
  const { status, connection } = useHomeAssistant();
  const [haUrl, setHaUrl] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("ha_url") || "";
    }
    return "";
  });

  // Site branding settings from Zustand store
  const siteTitle = useSiteSettings((state) => state.siteTitle);
  const siteIcon = useSiteSettings((state) => state.siteIcon);
  const primaryColor = useSiteSettings((state) => state.primaryColor);
  const setSiteTitle = useSiteSettings((state) => state.setSiteTitle);
  const setSiteIcon = useSiteSettings((state) => state.setSiteIcon);
  const setPrimaryColor = useSiteSettings((state) => state.setPrimaryColor);
  const resetToDefaults = useSiteSettings((state) => state.resetToDefaults);

  // Save button feedback state
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  const handleSaveBranding = () => {
    setSaving(true);
    // Force a re-read from localStorage to ensure persistence
    // (Zustand already auto-saves, but this provides user feedback)
    setTimeout(() => {
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 300);
  };

  const isConnected = status === "connected";

  return (
    <div className="p-6 max-w-2xl">
      <h2 className="text-lg font-semibold text-text-primary mb-6">Site & Home Assistant Settings</h2>

      {/* Site Branding Section */}
      <SettingsSection
        icon={<Sparkles className="w-5 h-5" />}
        title="Site Branding"
        description="Customize your dashboard appearance"
      >
        <div className="space-y-6">
          {/* Site Title */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              <Type className="w-4 h-4 inline mr-1" />
              App Title
            </label>
            <input
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              placeholder="HA Dashboard"
              className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-primary placeholder:text-text-secondary
                         focus:outline-none focus:ring-1 focus:ring-accent/50"
            />
            <p className="text-xs text-text-secondary mt-1">
              Displayed in the browser tab and header
            </p>
          </div>

          {/* Site Icon */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              <Home className="w-4 h-4 inline mr-1" />
              Site Icon
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowIconPicker(true)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-all"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: primaryColor }}
                >
                  <MdiIcon path={getIconPathSync(siteIcon || "mdi:home") || FALLBACK_ICONS.home} className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-text-primary">
                    {siteIcon ? siteIcon.replace("mdi", "") : "Home"}
                  </p>
                  <p className="text-xs text-text-secondary">Click to change</p>
                </div>
              </button>
            </div>
            <p className="text-xs text-text-secondary mt-2">
              Shown in the sidebar and header
            </p>
            {showIconPicker && (
              <div className="mt-3">
                <MdiIconPicker
                  value={siteIcon || "mdiHome"}
                  onChange={(icon) => {
                    setSiteIcon(icon);
                    setShowIconPicker(false);
                  }}
                  onClose={() => setShowIconPicker(false)}
                />
              </div>
            )}
          </div>

          {/* Primary Color Picker */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              <Palette className="w-4 h-4 inline mr-1" />
              Theme Color
            </label>
            <div className="flex flex-wrap gap-3">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setPrimaryColor(color.value)}
                  className="w-10 h-10 rounded-full transition-all duration-200
                             hover:scale-110 active:scale-95"
                  style={{
                    backgroundColor: color.value,
                    boxShadow: primaryColor === color.value
                      ? `0 0 20px ${color.value}80, 0 0 0 4px white, 0 0 0 6px ${color.value}`
                      : "none",
                  }}
                  title={color.name}
                />
              ))}
            </div>
            <p className="text-xs text-text-secondary mt-2">
              Current: <span className="font-mono">{primaryColor}</span>
            </p>
          </div>

          {/* Live Preview */}
          <div className="pt-2">
            <label className="block text-sm text-text-secondary mb-2">
              Live Preview
            </label>
            <div
              className="p-4 rounded-[20px] bg-white/70 dark:bg-black/20 backdrop-blur-md border border-transparent
                         shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  <MdiIcon path={getIconPathSync(siteIcon || "mdi:home") || FALLBACK_ICONS.home} className="w-4 h-4" />
                </div>
                <span className="font-semibold text-[#212121]">{siteTitle || "HA Dashboard"}</span>
              </div>
              <div className="flex gap-2">
                <button
                  className="px-3 py-1.5 rounded-lg text-white text-sm font-medium
                             transition-all hover:opacity-90"
                  style={{ backgroundColor: primaryColor }}
                >
                  Primary Button
                </button>
                <button
                  className="px-3 py-1.5 rounded-lg text-sm font-medium border
                             transition-all hover:opacity-80"
                  style={{
                    borderColor: primaryColor,
                    color: primaryColor,
                  }}
                >
                  Secondary
                </button>
              </div>
            </div>
          </div>

          {/* Save & Reset Buttons */}
          <div className="flex items-center justify-between pt-4 mt-4 bg-black/[0.02] dark:bg-white/[0.02] -mx-6 px-6 pb-4">
            <button
              onClick={resetToDefaults}
              className="text-sm text-text-secondary hover:text-red-500 transition-colors"
            >
              Reset to defaults
            </button>
            <button
              onClick={handleSaveBranding}
              disabled={saving}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all",
                saveSuccess
                  ? "bg-green-500 text-white"
                  : "bg-accent text-white hover:opacity-90"
              )}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>

          {/* Success Message */}
          {saveSuccess && (
            <div className="p-3 rounded-lg bg-green-500/10 text-green-600 text-sm flex items-center gap-2">
              <Check className="w-4 h-4" />
              Your branding settings have been saved and applied!
            </div>
          )}
        </div>
      </SettingsSection>

      {/* Connection Status */}
      <SettingsSection
        icon={<Server className="w-5 h-5" />}
        title="Home Assistant Connection"
        description="Manage your Home Assistant connection"
      >
        <div className="space-y-4">
          {/* Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-bg-secondary">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-3 h-3 rounded-full",
                isConnected ? "bg-green-500" : "bg-red-500"
              )} />
              <span className="text-sm text-text-primary">
                {isConnected ? "Connected" : "Disconnected"}
              </span>
            </div>
            {isConnected && (
              <span className="text-xs text-text-secondary">
                {haUrl}
              </span>
            )}
          </div>

          {/* URL Input */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Home Assistant URL
            </label>
            <input
              type="url"
              value={haUrl}
              onChange={(e) => setHaUrl(e.target.value)}
              placeholder="http://homeassistant.local:8123"
              className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-primary placeholder:text-text-secondary
                         focus:outline-none focus:ring-1 focus:ring-accent/50"
            />
            <p className="text-xs text-text-secondary mt-1">
              The URL of your Home Assistant instance
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                localStorage.setItem("ha_url", haUrl);
                window.location.reload();
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white
                         hover:bg-accent/80 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reconnect
            </button>
            {haUrl && (
              <a
                href={haUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-secondary
                           text-text-primary hover:bg-bg-secondary/80 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Open HA
              </a>
            )}
          </div>
        </div>
      </SettingsSection>

      {/* Network Settings */}
      <NetworkSettingsCard />

      {/* Data & Storage */}
      <SettingsSection
        icon={<Database className="w-5 h-5" />}
        title="Data & Storage"
        description="Manage cached data and storage"
      >
        <div className="space-y-3">
          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-500
                       hover:bg-red-500/20 transition-colors"
          >
            Clear all cached data
          </button>
          <p className="text-xs text-text-secondary">
            This will clear all stored settings and require you to reconnect to Home Assistant.
          </p>
        </div>
      </SettingsSection>

      {/* Security */}
      <SettingsSection
        icon={<Shield className="w-5 h-5" />}
        title="Security"
        description="Security and access settings"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-bg-secondary">
            <div>
              <p className="text-sm text-text-primary">Access Token</p>
              <p className="text-xs text-text-secondary">
                {isConnected ? "Token stored securely" : "No token stored"}
              </p>
            </div>
            {isConnected && (
              <Check className="w-5 h-5 text-green-500" />
            )}
          </div>
        </div>
      </SettingsSection>

      {/* About */}
      <SettingsSection
        icon={<Settings className="w-5 h-5" />}
        title="About"
        description="Information about the dashboard"
      >
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">Version</span>
            <span className="text-text-primary">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Built with</span>
            <span className="text-text-primary">Next.js, React, TypeScript</span>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}

interface HAConfig {
  location_name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  unit_system: "metric" | "imperial" | "us_customary";
  currency: string;
  time_zone: string;
  language: string;
  country: string;
}

interface HAConfigResponse {
  location_name?: string;
  latitude?: number;
  longitude?: number;
  elevation?: number;
  unit_system?: { length_unit?: string };
  currency?: string;
  time_zone?: string;
  language?: string;
  country?: string;
}

function HAConfigSettings() {
  const { connection, status } = useHomeAssistant();
  const [config, setConfig] = useState<HAConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<HAConfig>>({});

  const isConnected = status === "connected";

  // Fetch config on mount
  useEffect(() => {
    const fetchConfig = async () => {
      if (!connection) {
        setLoading(false);
        return;
      }

      try {
        const result = await connection.sendMessagePromise<HAConfigResponse>({
          type: "get_config",
        });

        if (result) {
          const haConfig: HAConfig = {
            location_name: result.location_name || "",
            latitude: result.latitude || 0,
            longitude: result.longitude || 0,
            elevation: result.elevation || 0,
            unit_system: result.unit_system?.length_unit === "mi" ? "imperial" : "metric",
            currency: result.currency || "USD",
            time_zone: result.time_zone || "UTC",
            language: result.language || "en",
            country: result.country || "",
          };
          setConfig(haConfig);
          setFormData(haConfig);
        }
      } catch (err) {
        console.error("Failed to fetch HA config:", err);
        setError("Failed to load Home Assistant configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, [connection]);

  const handleSave = useCallback(async () => {
    if (!connection) return;

    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await connection.sendMessagePromise({
        type: "config/core/update",
        location_name: formData.location_name,
        latitude: formData.latitude,
        longitude: formData.longitude,
        elevation: formData.elevation,
        unit_system: formData.unit_system,
        currency: formData.currency,
        time_zone: formData.time_zone,
        language: formData.language,
        country: formData.country,
      });

      setConfig(formData as HAConfig);
      setSuccessMessage("Settings saved successfully");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error("Failed to save HA config:", err);
      setError("Failed to save settings. Make sure you have admin permissions.");
    } finally {
      setSaving(false);
    }
  }, [connection, formData]);

  const updateField = <K extends keyof HAConfig>(field: K, value: HAConfig[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const hasChanges = JSON.stringify(config) !== JSON.stringify(formData);

  if (!isConnected) {
    return (
      <div className="p-6 max-w-2xl">
        <h2 className="text-lg font-semibold text-text-primary mb-6">Home Assistant Settings</h2>
        <div className="p-4 rounded-lg bg-yellow-500/10 text-yellow-600">
          Please connect to Home Assistant to view and edit settings.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6 max-w-2xl">
        <h2 className="text-lg font-semibold text-text-primary mb-6">Home Assistant Settings</h2>
        <div className="flex items-center justify-center p-8">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-text-primary">Home Assistant Settings</h2>
        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
            hasChanges
              ? "bg-accent text-white hover:bg-accent/80"
              : "bg-bg-secondary text-text-secondary cursor-not-allowed"
          )}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>

      {error && (
        <div className="mb-6 p-3 rounded-lg bg-red-500/10 text-red-500 text-sm">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-3 rounded-lg bg-green-500/10 text-green-500 text-sm flex items-center gap-2">
          <Check className="w-4 h-4" />
          {successMessage}
        </div>
      )}

      {/* General */}
      <SettingsSection
        icon={<Home className="w-5 h-5" />}
        title="General"
        description="Basic Home Assistant settings"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Instance Name</label>
            <input
              type="text"
              value={formData.location_name || ""}
              onChange={(e) => updateField("location_name", e.target.value)}
              placeholder="Home"
              className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-primary placeholder:text-text-secondary
                         focus:outline-none focus:ring-1 focus:ring-accent/50"
            />
            <p className="text-xs text-text-secondary mt-1">
              The name of your Home Assistant instance
            </p>
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Country</label>
            <input
              type="text"
              value={formData.country || ""}
              onChange={(e) => updateField("country", e.target.value)}
              placeholder="US"
              className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-primary placeholder:text-text-secondary
                         focus:outline-none focus:ring-1 focus:ring-accent/50"
            />
            <p className="text-xs text-text-secondary mt-1">
              ISO 3166-1 alpha-2 country code (e.g., US, GB, DE)
            </p>
          </div>
        </div>
      </SettingsSection>

      {/* Location */}
      <SettingsSection
        icon={<MapPin className="w-5 h-5" />}
        title="Location"
        description="Set your home location for weather and sun tracking"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Latitude</label>
              <input
                type="number"
                step="0.000001"
                value={formData.latitude || ""}
                onChange={(e) => updateField("latitude", parseFloat(e.target.value))}
                placeholder="0.0"
                className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary placeholder:text-text-secondary
                           focus:outline-none focus:ring-1 focus:ring-accent/50"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">Longitude</label>
              <input
                type="number"
                step="0.000001"
                value={formData.longitude || ""}
                onChange={(e) => updateField("longitude", parseFloat(e.target.value))}
                placeholder="0.0"
                className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                           text-text-primary placeholder:text-text-secondary
                           focus:outline-none focus:ring-1 focus:ring-accent/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Elevation (meters)</label>
            <input
              type="number"
              value={formData.elevation || ""}
              onChange={(e) => updateField("elevation", parseInt(e.target.value, 10))}
              placeholder="0"
              className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-primary placeholder:text-text-secondary
                         focus:outline-none focus:ring-1 focus:ring-accent/50"
            />
          </div>
        </div>
      </SettingsSection>

      {/* Units */}
      <SettingsSection
        icon={<Ruler className="w-5 h-5" />}
        title="Unit System"
        description="Choose your preferred unit system"
      >
        <div className="grid grid-cols-3 gap-3">
          <UnitOption
            label="Metric"
            description="°C, km, kg"
            active={formData.unit_system === "metric"}
            onClick={() => updateField("unit_system", "metric")}
          />
          <UnitOption
            label="Imperial"
            description="°F, mi, lb"
            active={formData.unit_system === "imperial"}
            onClick={() => updateField("unit_system", "imperial")}
          />
          <UnitOption
            label="US Customary"
            description="°F, mi, lb"
            active={formData.unit_system === "us_customary"}
            onClick={() => updateField("unit_system", "us_customary")}
          />
        </div>
      </SettingsSection>

      {/* Time Zone */}
      <SettingsSection
        icon={<Clock className="w-5 h-5" />}
        title="Time Zone"
        description="Set your local time zone"
      >
        <div>
          <input
            type="text"
            value={formData.time_zone || ""}
            onChange={(e) => updateField("time_zone", e.target.value)}
            placeholder="America/New_York"
            className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                       text-text-primary placeholder:text-text-secondary
                       focus:outline-none focus:ring-1 focus:ring-accent/50"
          />
          <p className="text-xs text-text-secondary mt-1">
            IANA time zone (e.g., America/New_York, Europe/London, Asia/Tokyo)
          </p>
        </div>
      </SettingsSection>

      {/* Currency */}
      <SettingsSection
        icon={<DollarSign className="w-5 h-5" />}
        title="Currency"
        description="Set your local currency for energy costs"
      >
        <div>
          <input
            type="text"
            value={formData.currency || ""}
            onChange={(e) => updateField("currency", e.target.value.toUpperCase())}
            placeholder="USD"
            maxLength={3}
            className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                       text-text-primary placeholder:text-text-secondary
                       focus:outline-none focus:ring-1 focus:ring-accent/50 uppercase"
          />
          <p className="text-xs text-text-secondary mt-1">
            ISO 4217 currency code (e.g., USD, EUR, GBP)
          </p>
        </div>
      </SettingsSection>

      {/* Language */}
      <SettingsSection
        icon={<Languages className="w-5 h-5" />}
        title="Language"
        description="Set the language for Home Assistant"
      >
        <div>
          <select
            value={formData.language || "en"}
            onChange={(e) => updateField("language", e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                       text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
          >
            <option value="en">English</option>
            <option value="de">Deutsch</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="it">Italiano</option>
            <option value="nl">Nederlands</option>
            <option value="pl">Polski</option>
            <option value="pt">Português</option>
            <option value="ru">Русский</option>
            <option value="zh-Hans">简体中文</option>
            <option value="zh-Hant">繁體中文</option>
            <option value="ja">日本語</option>
            <option value="ko">한국어</option>
          </select>
        </div>
      </SettingsSection>
    </div>
  );
}

interface UnitOptionProps {
  label: string;
  description: string;
  active: boolean;
  onClick: () => void;
}

function UnitOption({ label, description, active, onClick }: UnitOptionProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 p-3 rounded-[20px] border-2 transition-all text-center",
        active
          ? "border-accent bg-accent/10 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
          : "border-transparent bg-white/60 dark:bg-slate-800/60 shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
      )}
    >
      <span className={cn("text-sm font-medium", active ? "text-accent" : "text-text-primary")}>
        {label}
      </span>
      <span className="text-xs text-text-secondary">{description}</span>
    </button>
  );
}

interface SettingsSectionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}

function SettingsSection({ icon, title, description, children }: SettingsSectionProps) {
  return (
    <div className="mb-8">
      <div className="flex items-start gap-3 mb-4">
        <div className="p-2 rounded-lg bg-bg-secondary text-text-secondary">
          {icon}
        </div>
        <div>
          <h3 className="font-medium text-text-primary">{title}</h3>
          <p className="text-sm text-text-secondary">{description}</p>
        </div>
      </div>
      <div className="ml-11">
        {children}
      </div>
    </div>
  );
}

interface ThemeOptionProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

function ThemeOption({ icon, label, active, onClick }: ThemeOptionProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-2 p-4 rounded-[20px] border-2 transition-all",
        active
          ? "border-accent bg-accent/10 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
          : "border-transparent bg-white/60 dark:bg-slate-800/60 shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
      )}
    >
      <div className={cn(active ? "text-accent" : "text-text-secondary")}>
        {icon}
      </div>
      <span className={cn("text-sm font-medium", active ? "text-accent" : "text-text-primary")}>
        {label}
      </span>
    </button>
  );
}

interface SettingsToggleProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function SettingsToggle({ label, description, checked, onChange }: SettingsToggleProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-text-primary">{label}</p>
        <p className="text-xs text-text-secondary">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          "w-11 h-6 rounded-full transition-colors relative",
          checked ? "bg-accent" : "bg-bg-primary"
        )}
      >
        <div
          className={cn(
            "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
            checked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
}

// ============================================
// Network Settings Card
// ============================================

interface NetworkSettings {
  externalUrl: string;
  internalUrl: string;
  autoInternalUrl: boolean;
}

type ConnectionStatus = 'checking' | 'reachable' | 'unreachable' | 'unknown';

// Helper: Validate URL format
function isValidUrl(url: string): { valid: boolean; error?: string } {
  if (!url.trim()) {
    return { valid: true };
  }

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { valid: false, error: 'URL must start with http:// or https://' };
    }
    return { valid: true };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

// Helper: Check if user is on local network
function isOnLocalNetwork(internalUrl: string): boolean {
  if (!internalUrl) return false;

  try {
    const internalHostname = new URL(internalUrl).hostname;
    const currentHostname = window.location.hostname;

    if (currentHostname === internalHostname) return true;

    const privateRanges = [
      /^192\.168\./,
      /^10\./,
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
      /^localhost$/,
      /^127\./,
    ];

    const currentIsPrivate = privateRanges.some(r => r.test(currentHostname));
    const internalIsPrivate = privateRanges.some(r => r.test(internalHostname));

    return currentIsPrivate && internalIsPrivate;
  } catch {
    return false;
  }
}

// Helper: Check connectivity to URL
async function checkConnectivity(url: string): Promise<ConnectionStatus> {
  if (!url) return 'unknown';

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    await fetch(`${url}/api/`, {
      method: 'HEAD',
      mode: 'no-cors',
      signal: controller.signal,
    });

    clearTimeout(timeout);
    return 'reachable';
  } catch {
    return 'unreachable';
  }
}

// Helper: Mask URL for display
function maskUrl(url: string, visible: boolean): string {
  if (visible || !url) return url;

  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//••••••••`;
  } catch {
    return '••••••••';
  }
}

const NETWORK_SETTINGS_KEY = 'ha_network_settings';

function NetworkSettingsCard() {
  // Settings state
  const [externalUrl, setExternalUrl] = useState('');
  const [internalUrl, setInternalUrl] = useState('');
  const [autoInternalUrl, setAutoInternalUrl] = useState(true);

  // UI state
  const [isExternalUrlVisible, setIsExternalUrlVisible] = useState(false);
  const [isInternalUrlVisible, setIsInternalUrlVisible] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('unknown');
  const [isOnLocal, setIsOnLocal] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Validation state
  const [externalUrlError, setExternalUrlError] = useState<string | null>(null);
  const [internalUrlError, setInternalUrlError] = useState<string | null>(null);

  // Load settings from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem(NETWORK_SETTINGS_KEY);
    if (stored) {
      try {
        const settings: NetworkSettings = JSON.parse(stored);
        setExternalUrl(settings.externalUrl || '');
        setInternalUrl(settings.internalUrl || '');
        setAutoInternalUrl(settings.autoInternalUrl ?? true);
      } catch {
        // Invalid JSON, ignore
      }
    }

    // If auto mode and no internal URL, use the existing ha_url
    const haUrl = localStorage.getItem('ha_url');
    if (haUrl && !stored) {
      setInternalUrl(haUrl);
    }
  }, []);

  // When auto mode is toggled ON, use stored ha_url
  useEffect(() => {
    if (autoInternalUrl && typeof window !== 'undefined') {
      const haUrl = localStorage.getItem('ha_url');
      if (haUrl) {
        setInternalUrl(haUrl);
      }
    }
  }, [autoInternalUrl]);

  // Check connectivity periodically
  useEffect(() => {
    const urlToCheck = internalUrl;
    if (!urlToCheck) {
      setConnectionStatus('unknown');
      return;
    }

    const runCheck = async () => {
      setConnectionStatus('checking');
      const status = await checkConnectivity(urlToCheck);
      setConnectionStatus(status);
      setIsOnLocal(isOnLocalNetwork(urlToCheck));
    };

    runCheck();
    const interval = setInterval(runCheck, 30000);

    return () => clearInterval(interval);
  }, [internalUrl]);

  // Validate URLs on change
  useEffect(() => {
    const extValidation = isValidUrl(externalUrl);
    setExternalUrlError(extValidation.valid ? null : extValidation.error || null);
  }, [externalUrl]);

  useEffect(() => {
    const intValidation = isValidUrl(internalUrl);
    setInternalUrlError(intValidation.valid ? null : intValidation.error || null);
  }, [internalUrl]);

  const canSave = !externalUrlError && !internalUrlError;

  const handleCopy = async (text: string, fieldName: string) => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleSave = async () => {
    if (!canSave) return;

    setSaving(true);

    const settings: NetworkSettings = {
      externalUrl,
      internalUrl,
      autoInternalUrl,
    };

    localStorage.setItem(NETWORK_SETTINGS_KEY, JSON.stringify(settings));

    // Re-check connectivity after save
    if (internalUrl) {
      setConnectionStatus('checking');
      const status = await checkConnectivity(internalUrl);
      setConnectionStatus(status);
      setIsOnLocal(isOnLocalNetwork(internalUrl));
    }

    setSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleLaunchNativeHA = () => {
    const useInternal = connectionStatus === 'reachable' && isOnLocal && internalUrl;
    const targetUrl = useInternal ? internalUrl : externalUrl;

    if (targetUrl) {
      window.open(targetUrl, '_blank');
    }
  };

  const canLaunch = !!(externalUrl || internalUrl);

  return (
    <SettingsSection
      icon={<Globe className="w-5 h-5" />}
      title="Network Settings"
      description="Configure internal and external access URLs"
    >
      <div className="space-y-5">
        {/* External URL */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">
            External URL
          </label>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type={isExternalUrlVisible ? 'text' : 'password'}
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://myha.duckdns.org"
                className={cn(
                  "w-full px-3 py-2 rounded-lg border bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]",
                  "text-text-primary placeholder:text-text-secondary",
                  "focus:outline-none focus:ring-1 focus:ring-accent/50",
                  externalUrlError ? "border-red-500" : "border-transparent"
                )}
              />
            </div>
            <button
              onClick={() => setIsExternalUrlVisible(!isExternalUrlVisible)}
              className="p-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-secondary hover:text-text-primary transition-colors"
              title={isExternalUrlVisible ? 'Hide URL' : 'Show URL'}
            >
              {isExternalUrlVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
            <button
              onClick={() => handleCopy(externalUrl, 'external')}
              disabled={!externalUrl}
              className={cn(
                "p-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] transition-colors",
                externalUrl
                  ? "text-text-secondary hover:text-text-primary"
                  : "text-text-secondary/50 cursor-not-allowed"
              )}
              title="Copy URL"
            >
              {copiedField === 'external' ? (
                <Check className="w-5 h-5 text-green-500" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </button>
          </div>
          {externalUrlError ? (
            <p className="text-xs text-red-500 mt-1">{externalUrlError}</p>
          ) : (
            <p className="text-xs text-text-secondary mt-1">
              Used when accessing from outside your network
            </p>
          )}
        </div>

        {/* Internal URL */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm text-text-secondary">
              Internal URL
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-secondary">Automatic</span>
              <button
                onClick={() => setAutoInternalUrl(!autoInternalUrl)}
                className={cn(
                  "w-10 h-5 rounded-full transition-colors relative",
                  autoInternalUrl ? "bg-accent" : "bg-bg-primary"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform",
                    autoInternalUrl ? "translate-x-5" : "translate-x-0.5"
                  )}
                />
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type={isInternalUrlVisible ? 'text' : 'password'}
                value={internalUrl}
                onChange={(e) => setInternalUrl(e.target.value)}
                placeholder="http://192.168.1.117:8123"
                disabled={autoInternalUrl}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]",
                  "text-text-primary placeholder:text-text-secondary",
                  "focus:outline-none focus:ring-1 focus:ring-accent/50",
                  internalUrlError ? "border-red-500" : "border-transparent",
                  autoInternalUrl && "opacity-60 cursor-not-allowed"
                )}
              />
            </div>
            <button
              onClick={() => setIsInternalUrlVisible(!isInternalUrlVisible)}
              className="p-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-secondary hover:text-text-primary transition-colors"
              title={isInternalUrlVisible ? 'Hide URL' : 'Show URL'}
            >
              {isInternalUrlVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
            <button
              onClick={() => handleCopy(internalUrl, 'internal')}
              disabled={!internalUrl}
              className={cn(
                "p-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] transition-colors",
                internalUrl
                  ? "text-text-secondary hover:text-text-primary"
                  : "text-text-secondary/50 cursor-not-allowed"
              )}
              title="Copy URL"
            >
              {copiedField === 'internal' ? (
                <Check className="w-5 h-5 text-green-500" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </button>
          </div>
          {internalUrlError ? (
            <p className="text-xs text-red-500 mt-1">{internalUrlError}</p>
          ) : (
            <p className="text-xs text-text-secondary mt-1">
              {autoInternalUrl
                ? "Using stored Home Assistant URL"
                : "Your local network address"}
            </p>
          )}
        </div>

        {/* Connection Status & Save */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={handleSave}
            disabled={!canSave || saving}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
              canSave && !saving
                ? "bg-accent text-white hover:bg-accent/80"
                : "bg-bg-secondary text-text-secondary cursor-not-allowed"
            )}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saveSuccess ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saveSuccess ? 'Saved!' : 'Save'}
          </button>

          {/* Connection Status Badge */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-secondary">Connection:</span>
            <div className={cn(
              "flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium",
              connectionStatus === 'reachable' && "bg-green-500/10 text-green-500",
              connectionStatus === 'unreachable' && "bg-red-500/10 text-red-500",
              connectionStatus === 'checking' && "bg-yellow-500/10 text-yellow-500",
              connectionStatus === 'unknown' && "bg-gray-500/10 text-gray-500"
            )}>
              {connectionStatus === 'checking' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : connectionStatus === 'reachable' ? (
                <Wifi className="w-3 h-3" />
              ) : connectionStatus === 'unreachable' ? (
                <WifiOff className="w-3 h-3" />
              ) : (
                <div className="w-3 h-3" />
              )}
              {connectionStatus === 'checking' && 'Checking...'}
              {connectionStatus === 'reachable' && 'Reachable'}
              {connectionStatus === 'unreachable' && 'Unreachable'}
              {connectionStatus === 'unknown' && 'Unknown'}
            </div>
          </div>
        </div>

        {/* Launch Native HA Button */}
        <button
          onClick={handleLaunchNativeHA}
          disabled={!canLaunch}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg",
            "font-medium transition-all",
            canLaunch
              ? "border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-text-primary hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
              : "bg-bg-secondary/50 text-text-secondary/50 cursor-not-allowed"
          )}
        >
          <Rocket className="w-5 h-5" />
          Launch Native HA
        </button>
        <p className="text-xs text-text-secondary text-center -mt-2">
          {connectionStatus === 'reachable' && isOnLocal
            ? "Will open internal URL (local network detected)"
            : externalUrl
              ? "Will open external URL"
              : "Configure a URL to enable"}
        </p>
      </div>
    </SettingsSection>
  );
}

"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import {
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Wifi,
  Shield,
  Globe,
  Key,
  LucideIcon,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AuthLayout } from "./AuthLayout";
import { useSiteSettings } from "@/stores/siteSettingsStore";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { getIconPath } from "@/components/ui/MdiIconPicker";

// Animated logo using site branding
function AnimatedLogo() {
  const { siteIcon, _hasHydrated } = useSiteSettings();
  const iconToUse = _hasHydrated ? siteIcon : "mdiHome";

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative"
    >
      {/* Outer glow ring - uses CSS variable for color */}
      <div
        className="absolute inset-0 rounded-[20px] blur-xl scale-150 opacity-30"
        style={{ background: `linear-gradient(135deg, var(--color-woow-blue), rgba(6, 182, 212, 0.5))` }}
      />

      {/* Icon container */}
      <div
        className="relative w-20 h-20 rounded-[20px] flex items-center justify-center bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm"
        style={{ border: `1px solid color-mix(in srgb, var(--color-woow-blue) 30%, transparent)` }}
      >
        <div className="absolute inset-0 rounded-[20px] bg-gradient-to-br from-white/50 to-transparent dark:from-white/5" />
        <span className="text-woow-blue">
          <MdiIcon
            path={getIconPath(iconToUse || "mdiHome") || ""}
            className="w-10 h-10"
          />
        </span>

        {/* Connection indicator */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30"
        >
          <Wifi className="w-3 h-3 text-white" strokeWidth={2.5} />
        </motion.div>
      </div>
    </motion.div>
  );
}

// Feature pill component with glass morphism
function FeaturePill({
  icon: Icon,
  text,
  delay,
}: {
  icon: typeof Shield;
  text: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-white/30 dark:border-slate-700/30 shadow-sm"
    >
      <Icon className="w-3.5 h-3.5 text-woow-blue/70" />
      <span className="text-xs text-text-secondary">{text}</span>
    </motion.div>
  );
}

// Input field component with glass morphism styling
function InputField({
  id,
  type,
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  icon: Icon,
  autoComplete,
  autoFocus,
  showToggle,
  onTogglePassword,
  showPassword,
  isFocused,
}: {
  id: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus: () => void;
  onBlur: () => void;
  placeholder: string;
  icon: LucideIcon;
  autoComplete?: string;
  autoFocus?: boolean;
  showToggle?: boolean;
  onTogglePassword?: () => void;
  showPassword?: boolean;
  isFocused: boolean;
}) {
  return (
    <div className="relative group">
      {/* Glow effect on focus */}
      <div
        className={cn(
          "absolute inset-0 rounded-[16px] blur-md transition-opacity duration-300",
          isFocused ? "opacity-100" : "opacity-0"
        )}
        style={{ background: `linear-gradient(135deg, color-mix(in srgb, var(--color-woow-blue) 30%, transparent), rgba(6, 182, 212, 0.2))` }}
      />

      <div className="relative">
        <Icon
          className={cn(
            "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200",
            isFocused ? "text-woow-blue" : "text-text-tertiary"
          )}
        />
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          className={cn(
            "w-full pl-12 pr-4 py-3.5 rounded-[16px]",
            "bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm",
            "border border-white/40 dark:border-slate-700/40",
            "text-text-primary placeholder:text-text-tertiary",
            "focus:outline-none focus:border-woow-blue/50",
            "transition-all duration-200",
            "shadow-sm",
            showToggle && "pr-12"
          )}
        />
        {showToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { connect, error: haError, status } = useHomeAssistant();
  const { siteTitle, _hasHydrated } = useSiteSettings();
  const displayTitle = _hasHydrated ? siteTitle : "your smart home dashboard";

  const [haUrl, setHaUrl] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const isSubmitting = status === "connecting";
  const error = localError || haError?.message;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    // Validate HA URL
    if (!haUrl.trim()) {
      setLocalError("Home Assistant URL is required");
      return;
    }

    // Validate URL format
    try {
      new URL(haUrl.trim());
    } catch {
      setLocalError("Invalid URL format");
      return;
    }

    // Validate access token
    if (!accessToken.trim()) {
      setLocalError("Access token is required");
      return;
    }

    if (accessToken.trim().length < 100) {
      setLocalError("Invalid access token format");
      return;
    }

    // Try to connect to HA with the provided URL and token
    await connect(haUrl.trim(), accessToken.trim());
  };

  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <AnimatedLogo />
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="font-display text-3xl font-semibold text-text-primary mb-2"
          >
            Welcome Back
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="text-text-secondary text-sm"
          >
            Sign in to access {displayTitle || "your smart home dashboard"}
          </motion.p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="flex items-center justify-center gap-2 mt-4 flex-wrap"
          >
            <FeaturePill icon={Shield} text="Secure" delay={0.6} />
            <FeaturePill icon={Wifi} text="Connected" delay={0.7} />
            <FeaturePill icon={Sparkles} text="Smart" delay={0.8} />
          </motion.div>
        </div>

        {/* Form Card - Glass morphism */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl rounded-[24px] p-8 border border-white/30 dark:border-slate-700/30 shadow-[0_8px_40px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_40px_rgba(0,0,0,0.3)]"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 p-4 rounded-[16px] bg-red-500/10 border border-red-500/20"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                </div>
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </motion.div>
            )}

            {/* HA URL */}
            <div>
              <label
                htmlFor="haUrl"
                className="block text-sm font-medium text-text-primary mb-2"
              >
                Home Assistant URL
              </label>
              <InputField
                id="haUrl"
                type="url"
                value={haUrl}
                onChange={(e) => setHaUrl(e.target.value)}
                onFocus={() => setFocusedField("haUrl")}
                onBlur={() => setFocusedField(null)}
                isFocused={focusedField === "haUrl"}
                placeholder="http://homeassistant.local:8123"
                icon={Globe}
                autoComplete="url"
                autoFocus
              />
            </div>

            {/* Access Token */}
            <div>
              <label
                htmlFor="accessToken"
                className="block text-sm font-medium text-text-primary mb-2"
              >
                Long-Lived Access Token
              </label>
              <InputField
                id="accessToken"
                type={showToken ? "text" : "password"}
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                onFocus={() => setFocusedField("accessToken")}
                onBlur={() => setFocusedField(null)}
                isFocused={focusedField === "accessToken"}
                placeholder="Paste your long-lived access token"
                icon={Key}
                autoComplete="off"
                showToggle
                showPassword={showToken}
                onTogglePassword={() => setShowToken(!showToken)}
              />
              <p className="mt-1.5 text-xs text-text-tertiary">
                Generate from HA → Profile → Long-Lived Access Tokens
              </p>
            </div>

            {/* Submit Button - uses CSS variable for dynamic color */}
            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className={cn(
                "w-full flex items-center justify-center gap-3 py-4 rounded-[16px]",
                "bg-woow-blue text-white font-display font-medium text-base",
                "shadow-lg hover:shadow-xl",
                "transition-all duration-200",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "group"
              )}
              style={{
                boxShadow: `0 10px 30px color-mix(in srgb, var(--color-woow-blue) 40%, transparent)`
              }}
            >
              {isSubmitting ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Bottom decorative element */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center gap-2 text-text-tertiary text-xs">
            <div className="w-8 h-px bg-gradient-to-r from-transparent to-border-primary" />
            <span>Powered by Home Assistant</span>
            <div className="w-8 h-px bg-gradient-to-l from-transparent to-border-primary" />
          </div>
        </motion.div>
      </motion.div>
    </AuthLayout>
  );
}

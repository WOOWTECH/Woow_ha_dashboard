'use client';

import React, { useState } from 'react';
import { motion } from "framer-motion";
import { GlassCard } from '@/components/woow/GlassCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useSiteSettings } from "@/stores/siteSettingsStore";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { FALLBACK_ICONS, getIconPathSync } from "@/lib/utils/iconUtils";
import { Wifi, Shield, Sparkles, Eye, EyeOff } from "lucide-react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";

export default function LoginPage() {
    const { siteTitle, siteIcon, _hasHydrated } = useSiteSettings();
    const { connect, error: haError, status } = useHomeAssistant();

    const [haUrl, setHaUrl] = useState("");
    const [accessToken, setAccessToken] = useState("");
    const [showToken, setShowToken] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    const isSubmitting = status === "connecting";
    const error = localError || haError?.message;
    const displayTitle = _hasHydrated ? siteTitle : "HA Dashboard";
    const iconToUse = _hasHydrated ? siteIcon : "mdiHome";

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
        <main className="min-h-screen relative flex items-center justify-center overflow-hidden bg-[#EFF1F5]">
            {/* Background Ambience */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558002038-10912cba39bd?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center" />
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[10px]" />

                {/* Floating shapes - use CSS variable for primary color */}
                <div
                    className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"
                    style={{ backgroundColor: 'var(--color-woow-blue)' }}
                />
                <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-[#F97316] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000" />
            </div>

            {/* Login Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 w-full max-w-md px-4"
            >
                <GlassCard className="p-10 border-transparent shadow-2xl backdrop-blur-2xl">
                    {/* Logo & Title */}
                    <div className="text-center mb-8">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="flex justify-center mb-4"
                        >
                            <div
                                className="relative w-16 h-16 rounded-[16px] flex items-center justify-center bg-white/80 backdrop-blur-sm shadow-lg"
                                style={{ border: '1px solid color-mix(in srgb, var(--color-woow-blue) 30%, transparent)' }}
                            >
                                <span className="text-woow-blue">
                                    <MdiIcon
                                        path={getIconPathSync(iconToUse || "mdi:home") || FALLBACK_ICONS.home}
                                        className="w-8 h-8"
                                    />
                                </span>
                                <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
                                    <Wifi className="w-2.5 h-2.5 text-white" strokeWidth={2.5} />
                                </div>
                            </div>
                        </motion.div>

                        <h1 className="text-2xl font-bold text-[#212121] mb-2">Welcome Back</h1>
                        <p className="text-[#646262]">Sign in to access {displayTitle}</p>

                        {/* Feature pills */}
                        <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 border border-white/30 shadow-sm">
                                <Shield className="w-3.5 h-3.5 text-woow-blue/70" />
                                <span className="text-xs text-[#646262]">Secure</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 border border-white/30 shadow-sm">
                                <Wifi className="w-3.5 h-3.5 text-woow-blue/70" />
                                <span className="text-xs text-[#646262]">Connected</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 border border-white/30 shadow-sm">
                                <Sparkles className="w-3.5 h-3.5 text-woow-blue/70" />
                                <span className="text-xs text-[#646262]">Smart</span>
                            </div>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mb-6 p-4 rounded-[16px] bg-red-500/10 border border-red-500/20"
                        >
                            <p className="text-sm text-red-600">{error}</p>
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="haUrl" className="text-[#646262] font-medium ml-1">Home Assistant URL</Label>
                            <Input
                                id="haUrl"
                                type="url"
                                placeholder="http://homeassistant.local:8123"
                                value={haUrl}
                                onChange={(e) => setHaUrl(e.target.value)}
                                className="h-12 rounded-[16px] bg-white/50 border-transparent focus:border-woow-blue focus:ring-woow-blue/20 font-medium placeholder:text-[#646262]/50 text-[#212121]"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="accessToken" className="text-[#646262] font-medium ml-1">Long-Lived Access Token</Label>
                            <div className="relative">
                                <Input
                                    id="accessToken"
                                    type={showToken ? "text" : "password"}
                                    placeholder="Paste your access token"
                                    value={accessToken}
                                    onChange={(e) => setAccessToken(e.target.value)}
                                    className="h-12 rounded-[16px] bg-white/50 border-transparent focus:border-woow-blue focus:ring-woow-blue/20 font-medium placeholder:text-[#646262]/50 text-[#212121] pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowToken(!showToken)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#646262] hover:text-[#212121] transition-colors"
                                >
                                    {showToken ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            <p className="text-xs text-[#646262]/70 ml-1">
                                Generate from HA → Profile → Long-Lived Access Tokens
                            </p>
                        </div>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full h-12 rounded-[16px] bg-woow-blue hover:opacity-90 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all mt-4 cursor-pointer disabled:opacity-50"
                            style={{
                                boxShadow: '0 10px 30px color-mix(in srgb, var(--color-woow-blue) 40%, transparent)'
                            }}
                        >
                            {isSubmitting ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                'Sign In'
                            )}
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-xs text-[#646262]">
                        Powered by Home Assistant
                    </div>
                </GlassCard>
            </motion.div>
        </main>
    );
}

"use client";

import React from "react";
import { motion } from "framer-motion";

interface AuthLayoutProps {
  children: React.ReactNode;
}

// Floating ambient orbs matching the app's glass morphism style
function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Primary blue orb - top right */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute top-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[120px]"
        style={{ background: "rgba(97, 131, 252, 0.15)" }}
      />

      {/* Secondary orange orb - bottom left */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, delay: 0.2, ease: "easeOut" }}
        className="absolute bottom-[-15%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[120px]"
        style={{ background: "rgba(249, 115, 22, 0.12)" }}
      />

      {/* Accent cyan orb - center right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.5 }}
        className="absolute top-[40%] right-[5%] w-[25%] h-[25%] rounded-full blur-[100px]"
        style={{ background: "rgba(6, 182, 212, 0.08)" }}
      />

      {/* Small accent orb - top left */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.8 }}
        className="absolute top-[15%] left-[10%] w-[15%] h-[15%] rounded-full blur-[80px]"
        style={{ background: "rgba(97, 131, 252, 0.1)" }}
      />
    </div>
  );
}

// Subtle grid pattern
function GridPattern() {
  return (
    <div
      className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]"
      style={{
        backgroundImage: `
          linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)
        `,
        backgroundSize: "80px 80px",
      }}
    />
  );
}

// Decorative connection nodes
function ConnectionNodes() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Node 1 */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 1 }}
        className="absolute top-[25%] right-[20%]"
      >
        <div className="relative">
          <div className="w-3 h-3 rounded-full bg-accent/20 animate-ping" />
          <div className="absolute inset-0 w-3 h-3 rounded-full bg-accent/40" />
        </div>
      </motion.div>

      {/* Node 2 */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 1.3 }}
        className="absolute bottom-[30%] left-[15%]"
      >
        <div className="relative">
          <div className="w-2 h-2 rounded-full bg-orange-500/20 animate-ping" style={{ animationDelay: "0.5s" }} />
          <div className="absolute inset-0 w-2 h-2 rounded-full bg-orange-500/30" />
        </div>
      </motion.div>

      {/* Node 3 */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 1.6 }}
        className="absolute top-[60%] right-[12%]"
      >
        <div className="relative">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-500/20 animate-ping" style={{ animationDelay: "1s" }} />
          <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-cyan-500/30" />
        </div>
      </motion.div>
    </div>
  );
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen font-body relative overflow-hidden bg-[rgb(var(--bg-primary))]">
      {/* Background image layer (if using woow background) */}
      <div className="woow-page-background" />

      {/* Gradient overlay for light/dark mode */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/80 dark:from-slate-900/90 dark:via-slate-900/80 dark:to-slate-900/90"
      />

      {/* Floating orbs */}
      <FloatingOrbs />

      {/* Grid pattern */}
      <GridPattern />

      {/* Connection nodes */}
      <ConnectionNodes />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6">
        {children}
      </div>
    </div>
  );
}

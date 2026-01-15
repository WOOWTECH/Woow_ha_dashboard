"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Home, Lock, User, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function LoginPage() {
  const { login, setup, needsSetup } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    // Validate inputs
    if (!username.trim()) {
      setError("Username is required");
      setIsSubmitting(false);
      return;
    }

    if (!password) {
      setError("Password is required");
      setIsSubmitting(false);
      return;
    }

    if (needsSetup) {
      // Setting up new credentials
      if (password.length < 4) {
        setError("Password must be at least 4 characters");
        setIsSubmitting(false);
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match");
        setIsSubmitting(false);
        return;
      }

      // Create new credentials
      setup(username.trim(), password);
    } else {
      // Logging in with existing credentials
      const success = login(username.trim(), password);
      if (!success) {
        setError("Invalid username or password");
        setIsSubmitting(false);
        return;
      }
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg-primary">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
            <Home className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">
            Home Assistant Dashboard
          </h1>
          <p className="text-text-secondary mt-2">
            {needsSetup
              ? "Create your login credentials to get started"
              : "Sign in to access your dashboard"}
          </p>
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-bg-card rounded-xl border border-border p-6 shadow-lg"
        >
          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-500/10 text-red-500">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Username */}
          <div className="mb-4">
            <label
              htmlFor="username"
              className="block text-sm font-medium text-text-secondary mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                autoComplete="username"
                autoFocus
                className={cn(
                  "w-full pl-10 pr-4 py-2.5 rounded-lg",
                  "bg-bg-secondary border border-border",
                  "text-text-primary placeholder:text-text-secondary",
                  "focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent",
                  "transition-colors"
                )}
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-4">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-text-secondary mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete={needsSetup ? "new-password" : "current-password"}
                className={cn(
                  "w-full pl-10 pr-12 py-2.5 rounded-lg",
                  "bg-bg-secondary border border-border",
                  "text-text-primary placeholder:text-text-secondary",
                  "focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent",
                  "transition-colors"
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password (only for setup) */}
          {needsSetup && (
            <div className="mb-4">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-text-secondary mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  autoComplete="new-password"
                  className={cn(
                    "w-full pl-10 pr-4 py-2.5 rounded-lg",
                    "bg-bg-secondary border border-border",
                    "text-text-primary placeholder:text-text-secondary",
                    "focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent",
                    "transition-colors"
                  )}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              "w-full flex items-center justify-center gap-2 py-2.5 rounded-lg",
              "bg-accent text-white font-medium",
              "hover:bg-accent/90 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {isSubmitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
            {needsSetup ? "Create Account" : "Sign In"}
          </button>

          {/* Setup Info */}
          {needsSetup && (
            <p className="mt-4 text-xs text-text-secondary text-center">
              These credentials will be used to protect access to your dashboard.
              They are stored locally in your browser.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

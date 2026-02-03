"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui";
import { validateUrl, validateToken } from "@/lib/ha";
import { Home, Key, ExternalLink } from "lucide-react";

interface SetupFormProps {
  onSubmit: (url: string, token: string) => Promise<void>;
  error?: string | null;
}

export function SetupForm({ onSubmit, error }: SetupFormProps) {
  const [url, setUrl] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    let hasError = false;

    if (!validateUrl(url)) {
      setUrlError("Please enter a valid URL (http:// or https://)");
      hasError = true;
    } else {
      setUrlError(null);
    }

    if (!validateToken(token)) {
      setTokenError("Please enter a valid long-lived access token");
      hasError = true;
    } else {
      setTokenError(null);
    }

    if (hasError) return;

    setLoading(true);
    try {
      await onSubmit(url, token);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
          <Home className="w-8 h-8 text-accent" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary">
          Connect to Home Assistant
        </h1>
        <p className="text-text-secondary mt-2">
          Enter your Home Assistant URL and access token to get started.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* URL Input */}
        <div>
          <label
            htmlFor="url"
            className="block text-sm font-medium text-text-primary mb-2"
          >
            Home Assistant URL
          </label>
          <div className="relative">
            <input
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://homeassistant.local:8123"
              className="w-full px-4 py-3 pl-10 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent"
            />
            <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
          </div>
          {urlError && (
            <p className="mt-1 text-sm text-red-500">{urlError}</p>
          )}
        </div>

        {/* Token Input */}
        <div>
          <label
            htmlFor="token"
            className="block text-sm font-medium text-text-primary mb-2"
          >
            Long-Lived Access Token
          </label>
          <div className="relative">
            <input
              id="token"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
              className="w-full px-4 py-3 pl-10 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent"
            />
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
          </div>
          {tokenError && (
            <p className="mt-1 text-sm text-red-500">{tokenError}</p>
          )}
          <a
            href="https://www.home-assistant.io/docs/authentication/#your-account-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-2 text-sm text-accent hover:underline"
          >
            How to create an access token
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Connection Error */}
        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          loading={loading}
          className="w-full"
        >
          Connect
        </Button>
      </form>
    </div>
  );
}

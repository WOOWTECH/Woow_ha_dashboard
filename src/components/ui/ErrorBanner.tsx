"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";
import { AlertTriangle, RefreshCw, X } from "lucide-react";
import { Button } from "./Button";

interface ErrorBannerProps {
  message: string;
  details?: string;
  recoverable?: boolean;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorBanner({
  message,
  details,
  recoverable = true,
  onRetry,
  onDismiss,
  className,
}: ErrorBannerProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3",
        className
      )}
    >
      <AlertTriangle className="h-5 w-5 flex-shrink-0 text-yellow-500" />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary">{message}</p>
        {details && (
          <p className="text-xs text-text-secondary mt-0.5">{details}</p>
        )}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {recoverable && onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Retry
          </Button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="rounded p-1 text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

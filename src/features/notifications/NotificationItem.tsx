"use client";

import React from "react";
import { X, AlertTriangle, XCircle, Plug, Bell, Info } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils/cn";
import { MarkdownContent } from "./MarkdownContent";
import type { HANotification } from "./useNotificationsStore";

interface NotificationItemProps {
  notification: HANotification;
  onDismiss: (id: string) => void;
  compact?: boolean;
}

type NotificationType = "update" | "error" | "integration" | "info" | "default";

function getNotificationType(notification: HANotification): NotificationType {
  const text = `${notification.title || ""} ${notification.message}`.toLowerCase();

  if (text.includes("update") || text.includes("upgrade") || text.includes("new version")) {
    return "update";
  }
  if (text.includes("error") || text.includes("failed") || text.includes("failure")) {
    return "error";
  }
  if (text.includes("integration") || text.includes("config") || text.includes("setup")) {
    return "integration";
  }
  if (text.includes("info") || text.includes("notice")) {
    return "info";
  }
  return "default";
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "update":
      return { icon: AlertTriangle, color: "text-yellow-500", bg: "bg-yellow-500/10" };
    case "error":
      return { icon: XCircle, color: "text-red-500", bg: "bg-red-500/10" };
    case "integration":
      return { icon: Plug, color: "text-blue-500", bg: "bg-blue-500/10" };
    case "info":
      return { icon: Info, color: "text-accent", bg: "bg-accent/10" };
    default:
      return { icon: Bell, color: "text-text-secondary", bg: "bg-bg-secondary" };
  }
}

function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return "Unknown time";
  }
}

export function NotificationItem({
  notification,
  onDismiss,
  compact = false,
}: NotificationItemProps) {
  const type = getNotificationType(notification);
  const { icon: Icon, color, bg } = getNotificationIcon(type);
  const relativeTime = formatRelativeTime(notification.created_at);

  if (compact) {
    return (
      <div className="flex items-start gap-3 p-3 rounded-[20px] border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.25)] transition-all">
        {/* Icon */}
        <div className={cn("p-2 rounded-lg flex-shrink-0", bg)}>
          <Icon className={cn("w-4 h-4", color)} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {notification.title && (
            <h4 className="font-medium text-text-primary text-sm truncate">
              {notification.title}
            </h4>
          )}
          <div className="text-sm line-clamp-2">
            <MarkdownContent content={notification.message} />
          </div>
          <p className="text-xs text-text-secondary mt-1">{relativeTime}</p>
        </div>

        {/* Dismiss */}
        <button
          onClick={() => onDismiss(notification.notification_id)}
          className="p-1 rounded text-text-secondary hover:text-text-primary
                     hover:bg-bg-primary transition-colors flex-shrink-0"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-[20px] border border-transparent bg-white/70 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-all">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className={cn("p-2.5 rounded-lg", bg)}>
            <Icon className={cn("w-5 h-5", color)} />
          </div>
          <div>
            {notification.title && (
              <h4 className="font-medium text-text-primary">
                {notification.title}
              </h4>
            )}
            <p className="text-xs text-text-secondary">{relativeTime}</p>
          </div>
        </div>
      </div>

      {/* Message (Markdown) */}
      <div className="mb-4">
        <MarkdownContent content={notification.message} />
      </div>

      {/* Actions */}
      <div className="flex justify-end">
        <button
          onClick={() => onDismiss(notification.notification_id)}
          className="px-3 py-1.5 rounded-lg text-sm font-medium
                     text-text-secondary hover:text-text-primary
                     hover:bg-bg-primary transition-colors"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

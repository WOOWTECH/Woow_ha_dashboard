"use client";

import React, { memo } from "react";
import {
  LogbookEntry,
  formatRelativeTime,
  formatFullTime,
  getDomainFromEntityId,
} from "./useLogbook";
import {
  Lightbulb,
  ToggleRight,
  Thermometer,
  Speaker,
  Activity,
  Eye,
  Zap,
  FileCode,
  Film,
  Home,
  Calendar,
  Sun,
  Moon,
  Power,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ActivityItemProps {
  entry: LogbookEntry;
}

// Domain to icon mapping
const DOMAIN_ICONS: Record<string, React.ReactNode> = {
  light: <Lightbulb className="w-4 h-4" />,
  switch: <ToggleRight className="w-4 h-4" />,
  climate: <Thermometer className="w-4 h-4" />,
  media_player: <Speaker className="w-4 h-4" />,
  sensor: <Activity className="w-4 h-4" />,
  binary_sensor: <Eye className="w-4 h-4" />,
  automation: <Zap className="w-4 h-4" />,
  script: <FileCode className="w-4 h-4" />,
  scene: <Film className="w-4 h-4" />,
  person: <Home className="w-4 h-4" />,
  calendar: <Calendar className="w-4 h-4" />,
  sun: <Sun className="w-4 h-4" />,
  input_boolean: <Power className="w-4 h-4" />,
};

// State-based colors
function getStateColor(state?: string): string {
  if (!state) return "text-text-secondary";

  const lowerState = state.toLowerCase();
  if (["on", "home", "open", "playing", "active"].includes(lowerState)) {
    return "text-green-500";
  }
  if (["off", "away", "closed", "paused", "idle"].includes(lowerState)) {
    return "text-text-secondary";
  }
  if (["unavailable", "unknown"].includes(lowerState)) {
    return "text-yellow-500";
  }
  return "text-accent";
}

// Background color based on event type
function getEventBackground(entry: LogbookEntry): string {
  const domain = getDomainFromEntityId(entry.entity_id);
  if (domain === "automation") {
    return "bg-purple-500/5";
  }
  if (domain === "script") {
    return "bg-blue-500/5";
  }
  return "";
}

export const ActivityItem = memo(function ActivityItem({ entry }: ActivityItemProps) {
  const domain = entry.domain || getDomainFromEntityId(entry.entity_id);
  const icon = DOMAIN_ICONS[domain] || <AlertCircle className="w-4 h-4" />;
  const stateColor = getStateColor(entry.state);
  const bgColor = getEventBackground(entry);

  // Build message
  let message = entry.message || "";
  if (!message && entry.state) {
    message = `Changed to ${entry.state}`;
  }

  // Context info (who/what triggered it)
  let contextInfo = "";
  if (entry.context_entity_id_name) {
    contextInfo = `by ${entry.context_entity_id_name}`;
  } else if (entry.context_user_id) {
    contextInfo = "by user";
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors",
        bgColor
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "mt-0.5 p-1.5 rounded-xl",
          domain === "automation"
            ? "bg-purple-500/10 text-purple-500"
            : domain === "script"
            ? "bg-blue-500/10 text-blue-500"
            : "bg-bg-secondary text-text-secondary"
        )}
      >
        {icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm text-text-primary truncate">
            {entry.name}
          </span>
          {entry.state && (
            <span className={cn("text-xs font-medium", stateColor)}>
              {entry.state}
            </span>
          )}
        </div>

        {message && (
          <p className="text-sm text-text-secondary mt-0.5 truncate">
            {message}
            {contextInfo && (
              <span className="text-text-secondary/60"> {contextInfo}</span>
            )}
          </p>
        )}

        {entry.entity_id && (
          <p className="text-xs text-text-secondary/60 mt-1 truncate">
            {entry.entity_id}
          </p>
        )}
      </div>

      {/* Timestamp */}
      <div className="text-right flex-shrink-0">
        <div className="text-xs text-text-secondary">
          {formatRelativeTime(entry.when)}
        </div>
        <div className="text-xs text-text-secondary/60 mt-0.5">
          {new Date(entry.when).toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
});

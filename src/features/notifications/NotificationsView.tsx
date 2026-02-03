"use client";

import React, { useEffect, useCallback } from "react";
import { Bell, Trash2, RefreshCw, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useNotificationsStore } from "./useNotificationsStore";
import { NotificationItem } from "./NotificationItem";

export function NotificationsView() {
  const { connection, status } = useHomeAssistant();
  const notifications = useNotificationsStore((state) => state.notifications);
  const isLoading = useNotificationsStore((state) => state.isLoading);
  const error = useNotificationsStore((state) => state.error);
  const fetchNotifications = useNotificationsStore((state) => state.fetchNotifications);
  const dismissNotification = useNotificationsStore((state) => state.dismissNotification);
  const dismissAll = useNotificationsStore((state) => state.dismissAll);

  const isConnected = status === "connected";

  // Fetch notifications on mount
  useEffect(() => {
    if (connection) {
      fetchNotifications(connection);
    }
  }, [connection, fetchNotifications]);

  const handleDismiss = useCallback(
    async (notificationId: string) => {
      if (!connection) return;
      try {
        await dismissNotification(connection, notificationId);
      } catch (error) {
        console.warn("Failed to dismiss notification:", error);
      }
    },
    [connection, dismissNotification]
  );

  const handleDismissAll = useCallback(async () => {
    if (!connection) return;
    try {
      await dismissAll(connection);
    } catch (error) {
      console.error("Failed to dismiss all notifications:", error);
    }
  }, [connection, dismissAll]);

  const handleRefresh = useCallback(() => {
    if (connection) {
      fetchNotifications(connection);
    }
  }, [connection, fetchNotifications]);

  if (!isConnected) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-semibold text-text-primary mb-6 flex items-center gap-2">
          <Bell className="w-6 h-6" />
          Notifications
        </h2>
        <div className="flex flex-col items-center justify-center p-8 rounded-lg bg-yellow-500/10 gap-3">
          <AlertCircle className="w-8 h-8 text-yellow-500" />
          <p className="text-sm text-yellow-600 text-center">
            Please connect to Home Assistant to view notifications.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Notifications
            {notifications.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-sm font-medium">
                {notifications.length}
              </span>
            )}
          </h2>
          <p className="text-sm text-text-secondary mt-1">
            Manage system alerts and messages
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-lg
                       text-text-secondary hover:text-text-primary
                       hover:bg-bg-secondary transition-colors"
            title="Refresh"
          >
            <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
          </button>

          {notifications.length > 0 && (
            <button
              onClick={handleDismissAll}
              className="flex items-center gap-2 px-4 py-2 rounded-lg
                         text-red-500 hover:bg-red-500/10 transition-colors font-medium"
            >
              <Trash2 className="w-5 h-5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading && notifications.length === 0 ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 rounded-xl bg-bg-secondary">
          <div className="p-6 rounded-full bg-bg-primary mb-6">
            <Bell className="w-12 h-12 text-text-secondary" />
          </div>
          <h3 className="text-lg font-medium text-text-primary mb-2">No notifications</h3>
          <p className="text-sm text-text-secondary text-center max-w-sm">
            You&apos;re all caught up! System alerts and messages from Home Assistant will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.notification_id}
              notification={notification}
              onDismiss={handleDismiss}
            />
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, Trash2, ExternalLink } from "lucide-react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useNotificationsStore } from "./useNotificationsStore";
import { NotificationItem } from "./NotificationItem";

export function NotificationPanel() {
  const { connection } = useHomeAssistant();
  const isPanelOpen = useNotificationsStore((state) => state.isPanelOpen);
  const setPanelOpen = useNotificationsStore((state) => state.setPanelOpen);
  const notifications = useNotificationsStore((state) => state.notifications);
  const dismissNotification = useNotificationsStore((state) => state.dismissNotification);
  const dismissAll = useNotificationsStore((state) => state.dismissAll);

  const handleDismiss = useCallback(
    async (notificationId: string) => {
      if (!connection) return;
      try {
        await dismissNotification(connection, notificationId);
      } catch (error) {
        console.error("Failed to dismiss notification:", error);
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

  const handleViewAll = useCallback(() => {
    // All notifications are visible in the panel, just close it
    setPanelOpen(false);
  }, [setPanelOpen]);

  const handleClose = useCallback(() => {
    setPanelOpen(false);
  }, [setPanelOpen]);

  return (
    <AnimatePresence>
      {isPanelOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={handleClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-l border-transparent z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-text-primary" />
                <h2 className="text-lg font-semibold text-text-primary">Notifications</h2>
                {notifications.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium">
                    {notifications.length}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <button
                    onClick={handleDismissAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                               text-sm text-text-secondary hover:text-red-500
                               hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear
                  </button>
                )}
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-xl text-text-secondary hover:text-text-primary
                             hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="p-4 rounded-full bg-bg-secondary mb-4">
                    <Bell className="w-8 h-8 text-text-secondary" />
                  </div>
                  <h3 className="text-text-primary font-medium mb-1">No notifications</h3>
                  <p className="text-sm text-text-secondary">You&apos;re all caught up!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 5).map((notification) => (
                    <NotificationItem
                      key={notification.notification_id}
                      notification={notification}
                      onDismiss={handleDismiss}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
                <button
                  onClick={handleViewAll}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5
                             rounded-xl bg-black/5 dark:bg-white/5 text-text-primary
                             hover:bg-black/10 dark:hover:bg-white/10 transition-colors font-medium"
                >
                  View All
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

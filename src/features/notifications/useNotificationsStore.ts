import { create } from "zustand";
import type { Connection } from "home-assistant-js-websocket";

// Types
export interface HANotification {
  notification_id: string;
  title: string | null;
  message: string;
  created_at: string;
}

interface NotificationEvent {
  event_type: string;
  data: {
    action: "added" | "removed" | "current";
    notification_id?: string;
    title?: string;
    message?: string;
    created_at?: string;
  };
}

interface NotificationsState {
  notifications: HANotification[];
  isLoading: boolean;
  error: string | null;
  isPanelOpen: boolean;
}

interface NotificationsActions {
  fetchNotifications: (conn: Connection) => Promise<void>;
  subscribeToUpdates: (conn: Connection) => () => void;
  dismissNotification: (conn: Connection, notificationId: string) => Promise<void>;
  dismissAll: (conn: Connection) => Promise<void>;
  setPanelOpen: (open: boolean) => void;
  togglePanel: () => void;
  getUnreadCount: () => number;
  reset: () => void;
}

type NotificationsStore = NotificationsState & NotificationsActions;

const initialState: NotificationsState = {
  notifications: [],
  isLoading: false,
  error: null,
  isPanelOpen: false,
};

export const useNotificationsStore = create<NotificationsStore>((set, get) => ({
  ...initialState,

  fetchNotifications: async (conn: Connection) => {
    set({ isLoading: true, error: null });

    try {
      const result = await conn.sendMessagePromise<Record<string, HANotification>>({
        type: "persistent_notification/get",
      });

      // Convert object to array and sort by created_at (newest first)
      const notifications = Object.values(result || {}).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      set({ notifications, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch notifications";
      set({ error: message, isLoading: false });
    }
  },

  subscribeToUpdates: (conn: Connection) => {
    const handleEvent = (event: NotificationEvent) => {
      const { action, notification_id, title, message, created_at } = event.data;
      const state = get();

      switch (action) {
        case "added":
          if (notification_id && message && created_at) {
            const newNotification: HANotification = {
              notification_id,
              title: title || null,
              message,
              created_at,
            };

            // Add to beginning of list (newest first)
            set({
              notifications: [newNotification, ...state.notifications],
            });
          }
          break;

        case "removed":
          if (notification_id) {
            set({
              notifications: state.notifications.filter(
                (n) => n.notification_id !== notification_id
              ),
            });
          }
          break;

        case "current":
          // Full refresh - refetch all notifications
          get().fetchNotifications(conn);
          break;
      }
    };

    // Subscribe to persistent_notification_updated events
    let unsubscribe: (() => void) | null = null;

    conn
      .subscribeEvents(handleEvent, "persistent_notification_updated")
      .then((unsub) => {
        unsubscribe = unsub;
      })
      .catch((error) => {
        console.error("Failed to subscribe to notification events:", error);
      });

    // Return cleanup function
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  },

  dismissNotification: async (conn: Connection, notificationId: string) => {
    try {
      await conn.sendMessagePromise({
        type: "persistent_notification/dismiss",
        notification_id: notificationId,
      });

      // Optimistically remove from state
      set({
        notifications: get().notifications.filter(
          (n) => n.notification_id !== notificationId
        ),
      });
    } catch (error) {
      console.warn(`Failed to dismiss notification ${notificationId}`, error);
      // Do not set global error or throw, as this is likely a sync issue (already dismissed)
      // Just ensure it is removed from local state
      set({
        notifications: get().notifications.filter(
          (n) => n.notification_id !== notificationId
        ),
      });
    }
  },

  dismissAll: async (conn: Connection) => {
    const { notifications } = get();

    try {
      // Dismiss all notifications in parallel, but handle individual failures
      await Promise.all(
        notifications.map(async (n) => {
          try {
            await conn.sendMessagePromise({
              type: "persistent_notification/dismiss",
              notification_id: n.notification_id,
            });
          } catch (err) {
            console.warn(`Failed to dismiss notification ${n.notification_id}`, err);
            // Continue even if one fails
          }
        })
      );

      // Clear all from state (optimistic)
      set({ notifications: [] });

      // Optional: Refetch to ensure sync with server
      // get().fetchNotifications(conn); 
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to dismiss all notifications";
      set({ error: message });
      // Refetch to get accurate state in case of major error
      get().fetchNotifications(conn);
      throw error;
    }
  },

  setPanelOpen: (open: boolean) => {
    set({ isPanelOpen: open });
  },

  togglePanel: () => {
    set({ isPanelOpen: !get().isPanelOpen });
  },

  getUnreadCount: () => {
    const { notifications } = get();
    // Count notifications from last 24 hours, or all if less than 10
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const recentCount = notifications.filter(
      (n) => new Date(n.created_at).getTime() > dayAgo
    ).length;

    return recentCount > 0 ? recentCount : Math.min(notifications.length, 99);
  },

  reset: () => {
    set(initialState);
  },
}));

// Selector hooks
export const useNotificationCount = () => {
  return useNotificationsStore((state) => state.notifications.length);
};

export const useUnreadCount = () => {
  return useNotificationsStore((state) => {
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const recentCount = state.notifications.filter(
      (n) => new Date(n.created_at).getTime() > dayAgo
    ).length;
    return recentCount > 0 ? recentCount : Math.min(state.notifications.length, 99);
  });
};

export const useIsPanelOpen = () => {
  return useNotificationsStore((state) => state.isPanelOpen);
};

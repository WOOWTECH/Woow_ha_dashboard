"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useUnreadCount } from "./useNotificationsStore";

interface NotificationBadgeProps {
  onClick: () => void;
  collapsed?: boolean;
  active?: boolean;
}

export function NotificationBadge({
  onClick,
  collapsed = false,
  active = false,
}: NotificationBadgeProps) {
  const count = useUnreadCount();

  return (
    <button
      onClick={onClick}
      className={cn(
        "relative p-2 rounded-lg transition-colors",
        active
          ? "bg-accent/10 text-accent"
          : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary",
        collapsed && "mx-auto"
      )}
      title={count > 0 ? `${count} notifications` : "Notifications"}
    >
      <Bell className="w-5 h-5" />

      {/* Badge */}
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 30,
            }}
            className="absolute -top-1 -right-1"
          >
            <motion.div
              key={count}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
              }}
              className={cn(
                "flex items-center justify-center rounded-full",
                "bg-red-500 text-white font-semibold",
                count > 9 ? "min-w-[20px] h-5 px-1 text-xs" : "w-5 h-5 text-xs"
              )}
            >
              {count > 99 ? "99+" : count}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

// Compact version for nav item
interface NotificationNavItemProps {
  collapsed: boolean;
  active: boolean;
  onClick: () => void;
}

export function NotificationNavItem({
  collapsed,
  active,
  onClick,
}: NotificationNavItemProps) {
  const count = useUnreadCount();

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
        active
          ? "bg-accent/10 text-accent"
          : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
      )}
    >
      <div className="relative">
        <Bell className="w-5 h-5" />
        <AnimatePresence>
          {count > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500"
            />
          )}
        </AnimatePresence>
      </div>

      {!collapsed && (
        <>
          <span className="flex-1 text-left text-sm font-medium">Notifications</span>
          <AnimatePresence>
            {count > 0 && (
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-semibold"
              >
                {count > 99 ? "99+" : count}
              </motion.span>
            )}
          </AnimatePresence>
        </>
      )}
    </button>
  );
}

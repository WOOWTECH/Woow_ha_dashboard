"use client";

import React from "react";
import { ChevronRight, Shield, Crown, User } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { HAUser } from "./useUsersStore";
import { useUsersStore } from "./useUsersStore";

interface UserCardProps {
  user: HAUser;
  onClick: () => void;
}

export function UserCard({ user, onClick }: UserCardProps) {
  const getUserRole = useUsersStore((state) => state.getUserRole);
  const getPersonForUser = useUsersStore((state) => state.getPersonForUser);

  const role = getUserRole(user);
  const person = getPersonForUser(user.id);
  const displayName = user.name || user.username;
  const initials = getInitials(displayName);

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 p-4 rounded-[20px]",
        "border border-transparent bg-white/70 dark:bg-slate-900/60 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]",
        "hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.25)]",
        "transition-colors text-left",
        !user.is_active && "opacity-50"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center",
          "text-lg font-semibold",
          role === "owner" && "bg-blue-500/20 text-blue-400",
          role === "admin" && "bg-purple-500/20 text-purple-400",
          role === "user" && "bg-gray-500/20 text-gray-400"
        )}
      >
        {person?.picture ? (
          <img
            src={person.picture}
            alt={displayName}
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          initials
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-text-primary truncate">
            {displayName}
          </span>
          {user.system_generated && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-gray-500/20 text-gray-400">
              System
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <span>{user.username}@local</span>
          {user.local_only && (
            <>
              <span>•</span>
              <span>Local only</span>
            </>
          )}
          {!user.is_active && (
            <>
              <span>•</span>
              <span className="text-red-400">Inactive</span>
            </>
          )}
        </div>
      </div>

      {/* Role Badge */}
      <RoleBadge role={role} />

      {/* Arrow */}
      <ChevronRight className="w-5 h-5 text-text-secondary" />
    </button>
  );
}

interface RoleBadgeProps {
  role: "owner" | "admin" | "user";
}

function RoleBadge({ role }: RoleBadgeProps) {
  const config = {
    owner: {
      label: "Owner",
      icon: Crown,
      className: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    },
    admin: {
      label: "Admin",
      icon: Shield,
      className: "bg-purple-500/10 text-purple-400 border-purple-500/30",
    },
    user: {
      label: "User",
      icon: User,
      className: "bg-gray-500/10 text-gray-400 border-gray-500/30",
    },
  };

  const { label, icon: Icon, className } = config[role];

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-2.5 py-1 rounded-full",
        "text-xs font-medium border",
        className
      )}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

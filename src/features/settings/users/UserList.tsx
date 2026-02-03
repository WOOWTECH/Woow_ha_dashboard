"use client";

import React from "react";
import { Loader2, Users, AlertCircle } from "lucide-react";
import { useUsersStore } from "./useUsersStore";
import { UserCard } from "./UserCard";

export function UserList() {
  const users = useUsersStore((state) => state.users);
  const isLoading = useUsersStore((state) => state.isLoading);
  const error = useUsersStore((state) => state.error);
  const setSelectedUserId = useUsersStore((state) => state.setSelectedUserId);

  // Sort users: owners first, then admins, then regular users
  // Within each group, sort alphabetically by display name
  const sortedUsers = [...users].sort((a, b) => {
    const roleOrder = { owner: 0, admin: 1, user: 2 };
    const aRole = a.is_owner ? "owner" : a.group_ids.includes("system-admin") ? "admin" : "user";
    const bRole = b.is_owner ? "owner" : b.group_ids.includes("system-admin") ? "admin" : "user";

    if (roleOrder[aRole] !== roleOrder[bRole]) {
      return roleOrder[aRole] - roleOrder[bRole];
    }

    const aName = a.name || a.username;
    const bName = b.name || b.username;
    return aName.localeCompare(bName);
  });

  // Filter out system-generated users unless they're the only ones
  const visibleUsers = sortedUsers.filter(
    (u) => !u.system_generated || sortedUsers.length === sortedUsers.filter((x) => x.system_generated).length
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-6 h-6 animate-spin text-accent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 gap-3">
        <AlertCircle className="w-8 h-8 text-red-500" />
        <p className="text-sm text-red-500">{error}</p>
        <p className="text-xs text-text-secondary">
          Make sure you have administrator permissions.
        </p>
      </div>
    );
  }

  if (visibleUsers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 gap-3">
        <Users className="w-8 h-8 text-text-secondary" />
        <p className="text-sm text-text-secondary">No users found</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {visibleUsers.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          onClick={() => setSelectedUserId(user.id)}
        />
      ))}

      {/* Show count of hidden system users */}
      {sortedUsers.length > visibleUsers.length && (
        <p className="text-xs text-text-secondary text-center pt-2">
          {sortedUsers.length - visibleUsers.length} system user(s) hidden
        </p>
      )}
    </div>
  );
}

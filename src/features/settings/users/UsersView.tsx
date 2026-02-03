"use client";

import React, { useEffect } from "react";
import { Users, UserPlus, AlertCircle } from "lucide-react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useUsersStore } from "./useUsersStore";
import { UserList } from "./UserList";
import { UserDetailPanel } from "./UserDetailPanel";
import { AddUserModal } from "./AddUserModal";

export function UsersView() {
  const { connection, status } = useHomeAssistant();
  const fetchAll = useUsersStore((state) => state.fetchAll);
  const setAddModalOpen = useUsersStore((state) => state.setAddModalOpen);
  const error = useUsersStore((state) => state.error);

  const isConnected = status === "connected";

  // Fetch users and persons on mount
  useEffect(() => {
    if (connection) {
      fetchAll(connection);
    }
  }, [connection, fetchAll]);

  if (!isConnected) {
    return (
      <div className="p-6 max-w-2xl">
        <h2 className="text-lg font-semibold text-text-primary mb-6">Users & People</h2>
        <div className="flex flex-col items-center justify-center p-8 rounded-lg bg-yellow-500/10 gap-3">
          <AlertCircle className="w-8 h-8 text-yellow-500" />
          <p className="text-sm text-yellow-600 text-center">
            Please connect to Home Assistant to manage users.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
            <Users className="w-5 h-5" />
            Users & People
          </h2>
          <p className="text-sm text-text-secondary mt-1">
            Manage user accounts and permissions
          </p>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg
                     bg-accent text-white hover:bg-accent/80 transition-colors font-medium"
        >
          <UserPlus className="w-5 h-5" />
          Add User
        </button>
      </div>

      {/* Permission warning if error */}
      {error && error.includes("permission") && (
        <div className="mb-6 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-yellow-500">
                Administrator access required
              </p>
              <p className="text-xs text-text-secondary mt-1">
                You need Owner or Administrator permissions to manage users.
                Please log in with an admin account.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* User List */}
      <UserList />

      {/* Slide-out Panel */}
      <UserDetailPanel />

      {/* Add User Modal */}
      <AddUserModal />
    </div>
  );
}

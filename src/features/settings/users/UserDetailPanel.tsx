"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Trash2,
  Save,
  Loader2,
  Shield,
  Crown,
  User,
  Globe,
  Check,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useUsersStore, useSelectedUser } from "./useUsersStore";
import type { UpdateUserPayload } from "./useUsersStore";

const ADMIN_GROUP_ID = "system-admin";

export function UserDetailPanel() {
  const { connection } = useHomeAssistant();
  const selectedUser = useSelectedUser();
  const isPanelOpen = useUsersStore((state) => state.isPanelOpen);
  const setPanelOpen = useUsersStore((state) => state.setPanelOpen);
  const updateUser = useUsersStore((state) => state.updateUser);
  const deleteUser = useUsersStore((state) => state.deleteUser);
  const getUserRole = useUsersStore((state) => state.getUserRole);
  const getPersonForUser = useUsersStore((state) => state.getPersonForUser);

  // Form state
  const [displayName, setDisplayName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // UI state
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Initialize form when user changes
  useEffect(() => {
    if (selectedUser) {
      setDisplayName(selectedUser.name || "");
      setIsAdmin(selectedUser.group_ids.includes(ADMIN_GROUP_ID));
      setLocalOnly(selectedUser.local_only);
      setIsActive(selectedUser.is_active);
      setShowDeleteConfirm(false);
    }
  }, [selectedUser]);

  const handleClose = useCallback(() => {
    setPanelOpen(false);
  }, [setPanelOpen]);

  const handleSave = useCallback(async () => {
    if (!connection || !selectedUser) return;

    setSaving(true);
    try {
      const payload: UpdateUserPayload = {
        name: displayName || undefined,
        local_only: localOnly,
        is_active: isActive,
        group_ids: isAdmin ? [ADMIN_GROUP_ID] : [],
      };

      await updateUser(connection, selectedUser.id, payload);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (error) {
      console.error("Failed to save user:", error);
    } finally {
      setSaving(false);
    }
  }, [connection, selectedUser, displayName, localOnly, isActive, isAdmin, updateUser]);

  const handleDelete = useCallback(async () => {
    if (!connection || !selectedUser) return;

    setDeleting(true);
    try {
      await deleteUser(connection, selectedUser.id);
      handleClose();
    } catch (error) {
      console.error("Failed to delete user:", error);
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  }, [connection, selectedUser, deleteUser, handleClose]);

  if (!selectedUser) return null;

  const role = getUserRole(selectedUser);
  const person = getPersonForUser(selectedUser.id);
  const userName = selectedUser.name || selectedUser.username;
  const initials = getInitials(userName);

  const hasChanges =
    displayName !== (selectedUser.name || "") ||
    isAdmin !== selectedUser.group_ids.includes(ADMIN_GROUP_ID) ||
    localOnly !== selectedUser.local_only ||
    isActive !== selectedUser.is_active;

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 z-40 transition-opacity",
          isPanelOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={handleClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "fixed right-0 top-0 h-full w-full max-w-md bg-bg-card border-l border-transparent shadow-[-4px_0_16px_rgba(0,0,0,0.05)] dark:shadow-[-4px_0_20px_rgba(0,0,0,0.2)]",
          "z-50 transform transition-transform duration-300 ease-out",
          "flex flex-col",
          isPanelOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
          <button
            onClick={handleClose}
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>

          {!selectedUser.is_owner && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              disabled={deleting}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg
                         text-red-500 hover:bg-red-500/10 transition-colors"
            >
              {deleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              Delete
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Avatar & Name */}
          <div className="flex flex-col items-center mb-8">
            <div
              className={cn(
                "w-20 h-20 rounded-full flex items-center justify-center mb-4",
                "text-2xl font-semibold",
                role === "owner" && "bg-blue-500/20 text-blue-400",
                role === "admin" && "bg-purple-500/20 text-purple-400",
                role === "user" && "bg-gray-500/20 text-gray-400"
              )}
            >
              {person?.picture ? (
                <img
                  src={person.picture}
                  alt={userName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <h2 className="text-xl font-semibold text-text-primary">{userName}</h2>
            <p className="text-sm text-text-secondary">{selectedUser.username}@local</p>
          </div>

          {/* Display Name */}
          <div className="mb-6">
            <label className="block text-sm text-text-secondary mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Optional display name"
              className="w-full px-3 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]
                         text-text-primary placeholder:text-text-secondary
                         focus:outline-none focus:ring-1 focus:ring-accent/50"
            />
          </div>

          {/* Role Section */}
          <div className="mb-6">
            <label className="block text-sm text-text-secondary mb-2">Role</label>

            {selectedUser.is_owner ? (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                <Crown className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-blue-400">Owner</p>
                  <p className="text-xs text-text-secondary">
                    Full system access. Cannot be changed.
                  </p>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAdmin(!isAdmin)}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-lg border transition-all",
                  isAdmin
                    ? "bg-purple-500/10 border-purple-500/30"
                    : "border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
                )}
              >
                <div className="flex items-center gap-3">
                  <Shield
                    className={cn("w-5 h-5", isAdmin ? "text-purple-400" : "text-text-secondary")}
                  />
                  <div className="text-left">
                    <p className={cn("text-sm font-medium", isAdmin ? "text-purple-400" : "text-text-primary")}>
                      Administrator
                    </p>
                    <p className="text-xs text-text-secondary">
                      Full access to all settings and devices
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                    isAdmin ? "border-purple-400 bg-purple-400" : "border-text-secondary"
                  )}
                >
                  {isAdmin && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>
            )}
          </div>

          {/* Access Section */}
          <div className="mb-6">
            <label className="block text-sm text-text-secondary mb-2">Access</label>
            <button
              onClick={() => setLocalOnly(!localOnly)}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
                localOnly
                  ? "bg-accent/10 border-accent/30"
                  : "bg-bg-secondary border-border hover:border-accent/50"
              )}
            >
              <div className="flex items-center gap-3">
                <Globe
                  className={cn("w-5 h-5", localOnly ? "text-accent" : "text-text-secondary")}
                />
                <div className="text-left">
                  <p className={cn("text-sm font-medium", localOnly ? "text-accent" : "text-text-primary")}>
                    Local access only
                  </p>
                  <p className="text-xs text-text-secondary">
                    User can only log in from the local network
                  </p>
                </div>
              </div>
              <div
                className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                  localOnly ? "border-accent bg-accent" : "border-text-secondary"
                )}
              >
                {localOnly && <Check className="w-3 h-3 text-white" />}
              </div>
            </button>
          </div>

          {/* Status Section */}
          <div className="mb-6">
            <label className="block text-sm text-text-secondary mb-2">Status</label>
            <button
              onClick={() => !selectedUser.is_owner && setIsActive(!isActive)}
              disabled={selectedUser.is_owner}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
                selectedUser.is_owner && "opacity-50 cursor-not-allowed",
                isActive
                  ? "bg-green-500/10 border-green-500/30"
                  : "bg-red-500/10 border-red-500/30"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-3 h-3 rounded-full",
                    isActive ? "bg-green-500" : "bg-red-500"
                  )}
                />
                <div className="text-left">
                  <p className={cn("text-sm font-medium", isActive ? "text-green-400" : "text-red-400")}>
                    {isActive ? "Active" : "Inactive"}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {isActive
                      ? "User can log in and access Home Assistant"
                      : "User is disabled and cannot log in"}
                  </p>
                </div>
              </div>
              {!selectedUser.is_owner && (
                <div
                  className={cn(
                    "w-10 h-5 rounded-full transition-colors relative",
                    isActive ? "bg-green-500" : "bg-red-500/50"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform",
                      isActive ? "translate-x-5" : "translate-x-0.5"
                    )}
                  />
                </div>
              )}
            </button>
          </div>

          {/* Linked Person */}
          {person && (
            <div className="mb-6">
              <label className="block text-sm text-text-secondary mb-2">
                Linked Person
              </label>
              <div className="p-3 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)]">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-text-secondary" />
                  <div>
                    <p className="text-sm text-text-primary">{person.name}</p>
                    <p className="text-xs text-text-secondary">person.{person.id}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
          <button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg",
              "font-medium transition-colors",
              hasChanges && !saving
                ? "bg-accent text-white hover:bg-accent/80"
                : "bg-bg-secondary text-text-secondary cursor-not-allowed"
            )}
          >
            {saving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : saveSuccess ? (
              <Check className="w-5 h-5" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {saveSuccess ? "Saved!" : "Save Changes"}
          </button>
        </div>

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-6 z-10">
            <div className="rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] p-6 max-w-sm w-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-red-500/10">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-lg font-semibold text-text-primary">Delete User</h3>
              </div>
              <p className="text-sm text-text-secondary mb-6">
                Are you sure you want to delete <strong>{userName}</strong>? This action cannot
                be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2 rounded-lg bg-bg-secondary text-text-primary
                             hover:bg-bg-primary transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white
                             hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

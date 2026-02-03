"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
  X,
  Eye,
  EyeOff,
  Loader2,
  Shield,
  Globe,
  UserPlus,
  Check,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useUsersStore } from "./useUsersStore";

const ADMIN_GROUP_ID = "system-admin";

interface FormData {
  username: string;
  displayName: string;
  password: string;
  confirmPassword: string;
  localOnly: boolean;
  isAdmin: boolean;
  createPerson: boolean;
}

interface FormErrors {
  username?: string;
  displayName?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

const initialFormData: FormData = {
  username: "",
  displayName: "",
  password: "",
  confirmPassword: "",
  localOnly: false,
  isAdmin: false,
  createPerson: true,
};

export function AddUserModal() {
  const { connection } = useHomeAssistant();
  const isOpen = useUsersStore((state) => state.isAddModalOpen);
  const setOpen = useUsersStore((state) => state.setAddModalOpen);
  const createUser = useUsersStore((state) => state.createUser);
  const createPerson = useUsersStore((state) => state.createPerson);
  const users = useUsersStore((state) => state.users);

  // Form state
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(initialFormData);
      setErrors({});
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [isOpen]);

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when field changes
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
    } else if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    } else if (formData.username.length > 32) {
      newErrors.username = "Username must be less than 32 characters";
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = "Username can only contain letters, numbers, and underscores";
    } else if (users.some((u) => u.username?.toLowerCase() === formData.username.toLowerCase())) {
      newErrors.username = "Username already exists";
    }

    // Display name validation
    if (formData.displayName && formData.displayName.length > 64) {
      newErrors.displayName = "Display name must be less than 64 characters";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, users]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateForm() || !connection) return;

      setSubmitting(true);
      setErrors({});

      try {
        // Create user
        const user = await createUser(connection, {
          username: formData.username,
          password: formData.password,
          name: formData.displayName || undefined,
          local_only: formData.localOnly,
          group_ids: formData.isAdmin ? [ADMIN_GROUP_ID] : [],
        });

        // Create linked person if requested
        if (formData.createPerson) {
          try {
            await createPerson(
              connection,
              formData.displayName || formData.username,
              user.id
            );
          } catch (personError) {
            // Person creation failed but user was created - log warning
            console.warn("Failed to create linked person:", personError);
          }
        }

        // Success - close modal
        setOpen(false);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to create user";
        setErrors({ general: message });
      } finally {
        setSubmitting(false);
      }
    },
    [connection, formData, validateForm, createUser, createPerson, setOpen]
  );

  const handleClose = useCallback(() => {
    if (!submitting) {
      setOpen(false);
    }
  }, [submitting, setOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] w-full max-w-md pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
            <h2 className="text-lg font-semibold text-text-primary">Add New User</h2>
            <button
              onClick={handleClose}
              disabled={submitting}
              className="p-1 rounded-lg text-text-secondary hover:text-text-primary
                         hover:bg-bg-secondary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* General Error */}
              {errors.general && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-500">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{errors.general}</p>
                </div>
              )}

              {/* Username */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => updateField("username", e.target.value)}
                  placeholder="john_doe"
                  autoComplete="off"
                  className={cn(
                    "w-full px-3 py-2 rounded-lg bg-bg-secondary border",
                    "text-text-primary placeholder:text-text-secondary",
                    "focus:outline-none focus:ring-2 focus:ring-accent",
                    errors.username ? "border-red-500" : "border-border"
                  )}
                />
                {errors.username ? (
                  <p className="text-xs text-red-500 mt-1">{errors.username}</p>
                ) : (
                  <p className="text-xs text-text-secondary mt-1">
                    Used for login. Letters, numbers, underscore only.
                  </p>
                )}
              </div>

              {/* Display Name */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => updateField("displayName", e.target.value)}
                  placeholder="John Doe"
                  autoComplete="off"
                  className={cn(
                    "w-full px-3 py-2 rounded-lg bg-bg-secondary border",
                    "text-text-primary placeholder:text-text-secondary",
                    "focus:outline-none focus:ring-2 focus:ring-accent",
                    errors.displayName ? "border-red-500" : "border-border"
                  )}
                />
                {errors.displayName ? (
                  <p className="text-xs text-red-500 mt-1">{errors.displayName}</p>
                ) : (
                  <p className="text-xs text-text-secondary mt-1">
                    Optional. Shown in the UI instead of username.
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={cn(
                      "w-full px-3 py-2 pr-10 rounded-lg bg-bg-secondary border",
                      "text-text-primary placeholder:text-text-secondary",
                      "focus:outline-none focus:ring-2 focus:ring-accent",
                      errors.password ? "border-red-500" : "border-border"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1
                               text-text-secondary hover:text-text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm text-text-secondary mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => updateField("confirmPassword", e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={cn(
                      "w-full px-3 py-2 pr-10 rounded-lg bg-bg-secondary border",
                      "text-text-primary placeholder:text-text-secondary",
                      "focus:outline-none focus:ring-2 focus:ring-accent",
                      errors.confirmPassword ? "border-red-500" : "border-border"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1
                               text-text-secondary hover:text-text-primary transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              {/* Options */}
              <div className="space-y-3 pt-2">
                {/* Local Access Only */}
                <button
                  type="button"
                  onClick={() => updateField("localOnly", !formData.localOnly)}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
                    formData.localOnly
                      ? "bg-accent/10 border-accent/30"
                      : "bg-bg-secondary border-border hover:border-accent/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Globe
                      className={cn(
                        "w-5 h-5",
                        formData.localOnly ? "text-accent" : "text-text-secondary"
                      )}
                    />
                    <div className="text-left">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          formData.localOnly ? "text-accent" : "text-text-primary"
                        )}
                      >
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
                      formData.localOnly ? "border-accent bg-accent" : "border-text-secondary"
                    )}
                  >
                    {formData.localOnly && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>

                {/* Administrator */}
                <button
                  type="button"
                  onClick={() => updateField("isAdmin", !formData.isAdmin)}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
                    formData.isAdmin
                      ? "bg-purple-500/10 border-purple-500/30"
                      : "bg-bg-secondary border-border hover:border-accent/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Shield
                      className={cn(
                        "w-5 h-5",
                        formData.isAdmin ? "text-purple-400" : "text-text-secondary"
                      )}
                    />
                    <div className="text-left">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          formData.isAdmin ? "text-purple-400" : "text-text-primary"
                        )}
                      >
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
                      formData.isAdmin ? "border-purple-400 bg-purple-400" : "border-text-secondary"
                    )}
                  >
                    {formData.isAdmin && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>

                {/* Create Person */}
                <button
                  type="button"
                  onClick={() => updateField("createPerson", !formData.createPerson)}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
                    formData.createPerson
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-bg-secondary border-border hover:border-accent/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <UserPlus
                      className={cn(
                        "w-5 h-5",
                        formData.createPerson ? "text-green-400" : "text-text-secondary"
                      )}
                    />
                    <div className="text-left">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          formData.createPerson ? "text-green-400" : "text-text-primary"
                        )}
                      >
                        Create linked Person entity
                      </p>
                      <p className="text-xs text-text-secondary">
                        Enables presence tracking and personalization
                      </p>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center",
                      formData.createPerson ? "border-green-400 bg-green-400" : "border-text-secondary"
                    )}
                  >
                    {formData.createPerson && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 p-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={handleClose}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 rounded-lg bg-bg-secondary text-text-primary
                           hover:bg-bg-primary transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
                           bg-accent text-white hover:bg-accent/80 transition-colors font-medium
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <UserPlus className="w-5 h-5" />
                )}
                Create User
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

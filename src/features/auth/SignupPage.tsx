"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  Home,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
  Check,
  Lightbulb,
  Thermometer,
  Shield,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AuthLayout } from "./AuthLayout";

// Animated welcome illustration
function WelcomeIllustration() {
  const icons = [
    { Icon: Lightbulb, color: "amber", delay: 0.2 },
    { Icon: Thermometer, color: "cyan", delay: 0.4 },
    { Icon: Shield, color: "emerald", delay: 0.6 },
    { Icon: Zap, color: "violet", delay: 0.8 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="relative flex items-center justify-center"
    >
      {/* Central home icon */}
      <div className="relative">
        {/* Glowing backdrop */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-amber-500/30 to-cyan-500/20 blur-2xl scale-150" />

        {/* Main icon container */}
        <motion.div
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border border-transparent flex items-center justify-center overflow-hidden"
        >
          {/* Inner glow */}
          <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent" />

          <Home className="w-12 h-12 text-amber-500" strokeWidth={1.5} />

          {/* Sparkle effect */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.3 }}
            className="absolute top-2 right-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
          </motion.div>
        </motion.div>

        {/* Orbiting icons */}
        {icons.map(({ Icon, color, delay }, index) => {
          const angle = (index * 90 - 45) * (Math.PI / 180);
          const radius = 70;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay, duration: 0.4 }}
              className={cn(
                "absolute w-10 h-10 rounded-xl flex items-center justify-center",
                "bg-slate-800/80 border border-transparent backdrop-blur-sm"
              )}
              style={{
                left: `calc(50% + ${x}px - 20px)`,
                top: `calc(50% + ${y}px - 20px)`,
              }}
            >
              <Icon
                className={cn("w-5 h-5", {
                  "text-amber-400": color === "amber",
                  "text-cyan-400": color === "cyan",
                  "text-emerald-400": color === "emerald",
                  "text-violet-400": color === "violet",
                })}
              />
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// Password strength indicator
function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "At least 4 characters", valid: password.length >= 4 },
    { label: "Contains a number", valid: /\d/.test(password) },
    { label: "Contains uppercase", valid: /[A-Z]/.test(password) },
  ];

  const strength = checks.filter((c) => c.valid).length;
  const strengthColors = ["bg-slate-700", "bg-red-500", "bg-amber-500", "bg-emerald-500"];
  const strengthLabels = ["", "Weak", "Good", "Strong"];

  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className="mt-3 space-y-2"
    >
      {/* Strength bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden flex gap-0.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "flex-1 h-full rounded-full transition-colors duration-300",
                i <= strength ? strengthColors[strength] : "bg-slate-700"
              )}
            />
          ))}
        </div>
        <span
          className={cn("text-xs font-medium", {
            "text-red-400": strength === 1,
            "text-amber-400": strength === 2,
            "text-emerald-400": strength === 3,
          })}
        >
          {strengthLabels[strength]}
        </span>
      </div>

      {/* Check items */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {checks.map((check, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div
              className={cn(
                "w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors",
                check.valid ? "bg-emerald-500/20" : "bg-slate-700"
              )}
            >
              {check.valid && <Check className="w-2.5 h-2.5 text-emerald-400" />}
            </div>
            <span
              className={cn(
                "text-xs transition-colors",
                check.valid ? "text-emerald-400" : "text-slate-500"
              )}
            >
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// Step indicator
function StepIndicator({ currentStep }: { currentStep: number }) {
  const steps = ["Account", "Security"];

  return (
    <div className="flex items-center justify-center gap-3 mb-6">
      {steps.map((step, i) => (
        <React.Fragment key={step}>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-colors",
                i + 1 <= currentStep
                  ? "bg-amber-500 text-white"
                  : "bg-slate-700 text-slate-400"
              )}
            >
              {i + 1 <= currentStep ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span
              className={cn(
                "text-sm transition-colors",
                i + 1 <= currentStep ? "text-white" : "text-slate-500"
              )}
            >
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={cn(
                "w-8 h-0.5 rounded-full transition-colors",
                i + 1 < currentStep ? "bg-amber-500" : "bg-slate-700"
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// Input field component - defined outside to prevent re-creation on render
function InputField({
  id,
  type,
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  icon: Icon,
  autoComplete,
  autoFocus,
  showToggle,
  onTogglePassword,
  showPassword,
  isFocused,
}: {
  id: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus: () => void;
  onBlur: () => void;
  placeholder: string;
  icon: typeof User;
  autoComplete?: string;
  autoFocus?: boolean;
  showToggle?: boolean;
  onTogglePassword?: () => void;
  showPassword?: boolean;
  isFocused: boolean;
}) {
  return (
    <div className="relative group">
      {/* Glow effect on focus */}
      <div
        className={cn(
          "absolute inset-0 rounded-xl bg-gradient-to-r from-amber-500/20 to-cyan-500/20 blur-md transition-opacity duration-300",
          isFocused ? "opacity-100" : "opacity-0"
        )}
      />

      <div className="relative">
        <Icon
          className={cn(
            "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200",
            isFocused ? "text-amber-500" : "text-slate-500"
          )}
        />
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          className={cn(
            "w-full pl-12 pr-4 py-3.5 rounded-xl",
            "bg-slate-800/50 border border-slate-700/50",
            "text-white placeholder:text-slate-500",
            "focus:outline-none focus:border-amber-500/50",
            "transition-all duration-200",
            showToggle && "pr-12"
          )}
        />
        {showToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function SignupPage() {
  const { setup } = useAuth();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleNext = () => {
    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }
    if (username.length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (step === 1) {
      handleNext();
      return;
    }

    setIsSubmitting(true);

    if (password.length < 4) {
      setError("Password must be at least 4 characters");
      setIsSubmitting(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsSubmitting(false);
      return;
    }

    // Create credentials
    setup(username.trim(), password);
    setIsSubmitting(false);
  };

  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-6">
            <WelcomeIllustration />
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="font-display text-3xl font-semibold text-white mb-2"
          >
            Set Up Your Home
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="text-slate-400 text-sm"
          >
            Create your credentials to secure your smart home dashboard
          </motion.p>
        </div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="auth-card glass rounded-2xl p-8"
        >
          <StepIndicator currentStep={step} />

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                </div>
                <p className="text-sm text-red-400">{error}</p>
              </motion.div>
            )}

            {/* Step 1: Username */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-4">
                  <label
                    htmlFor="username"
                    className="block text-sm font-medium text-slate-300 mb-2"
                  >
                    Choose a username
                  </label>
                  <InputField
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onFocus={() => setFocusedField("username")}
                    onBlur={() => setFocusedField(null)}
                    isFocused={focusedField === "username"}
                    placeholder="Enter your username"
                    icon={User}
                    autoComplete="username"
                    autoFocus
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    This will be used to identify you on your dashboard
                  </p>
                </div>
              </motion.div>
            )}

            {/* Step 2: Password */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-slate-300 mb-2"
                  >
                    Create a password
                  </label>
                  <InputField
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    isFocused={focusedField === "password"}
                    placeholder="Create a secure password"
                    icon={Lock}
                    autoComplete="new-password"
                    autoFocus
                    showToggle
                    showPassword={showPassword}
                    onTogglePassword={() => setShowPassword(!showPassword)}
                  />
                  <PasswordStrength password={password} />
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-medium text-slate-300 mb-2"
                  >
                    Confirm password
                  </label>
                  <InputField
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onFocus={() => setFocusedField("confirmPassword")}
                    onBlur={() => setFocusedField(null)}
                    isFocused={focusedField === "confirmPassword"}
                    placeholder="Confirm your password"
                    icon={Lock}
                    autoComplete="new-password"
                  />
                  {confirmPassword && password !== confirmPassword && (
                    <p className="mt-2 text-xs text-red-400">
                      Passwords do not match
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Navigation buttons */}
            <div className="flex gap-3 pt-2">
              {step === 2 && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setStep(1)}
                  className="flex-1 py-3.5 rounded-xl border border-slate-700 text-slate-300 font-medium hover:bg-slate-800/50 transition-colors"
                >
                  Back
                </motion.button>
              )}

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl",
                  "bg-gradient-to-r from-amber-500 to-amber-600",
                  "text-white font-display font-medium",
                  "shadow-lg shadow-amber-500/25",
                  "hover:shadow-xl hover:shadow-amber-500/30",
                  "transition-all duration-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {isSubmitting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : step === 1 ? (
                  "Continue"
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Get Started
                  </>
                )}
              </motion.button>
            </div>
          </form>

          {/* Security note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-6 p-4 rounded-xl bg-slate-800/30 border border-slate-700/50"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-300 font-medium mb-1">
                  Your data stays private
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Credentials are stored securely in your browser. No data is
                  sent to external servers.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom decorative element */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center gap-2 text-slate-600 text-xs">
            <div className="w-8 h-px bg-gradient-to-r from-transparent to-slate-700" />
            <span>Powered by Home Assistant</span>
            <div className="w-8 h-px bg-gradient-to-l from-transparent to-slate-700" />
          </div>
        </motion.div>
      </motion.div>
    </AuthLayout>
  );
}

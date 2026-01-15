"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import {
  hasCredentialsSet,
  setupCredentials,
  validateCredentials,
  createSession,
  getSession,
  clearSession,
  clearAllAuth,
} from "@/lib/auth";

interface AuthContextState {
  isAuthenticated: boolean;
  isInitialized: boolean;
  needsSetup: boolean;
  username: string | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  setup: (username: string, password: string) => void;
  resetAuth: () => void;
}

const AuthContext = createContext<AuthContextState | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const session = getSession();
    if (session) {
      setIsAuthenticated(true);
      setUsername(session.username);
    }

    // Check if credentials have been set up
    setNeedsSetup(!hasCredentialsSet());
    setIsInitialized(true);
  }, []);

  const login = useCallback((inputUsername: string, inputPassword: string): boolean => {
    if (validateCredentials(inputUsername, inputPassword)) {
      createSession(inputUsername);
      setIsAuthenticated(true);
      setUsername(inputUsername);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setIsAuthenticated(false);
    setUsername(null);
  }, []);

  const setup = useCallback((newUsername: string, newPassword: string) => {
    setupCredentials(newUsername, newPassword);
    createSession(newUsername);
    setIsAuthenticated(true);
    setUsername(newUsername);
    setNeedsSetup(false);
  }, []);

  const resetAuth = useCallback(() => {
    clearAllAuth();
    setIsAuthenticated(false);
    setUsername(null);
    setNeedsSetup(true);
  }, []);

  const value: AuthContextState = {
    isAuthenticated,
    isInitialized,
    needsSetup,
    username,
    login,
    logout,
    setup,
    resetAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

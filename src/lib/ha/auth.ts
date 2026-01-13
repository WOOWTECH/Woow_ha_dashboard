import { createLongLivedTokenAuth, Auth } from "home-assistant-js-websocket";
import type { HACredentials } from "@/types/ha";

const CREDENTIALS_KEY = "ha_credentials";

export function createAuth(url: string, token: string): Auth {
  return createLongLivedTokenAuth(url, token);
}

export function saveCredentials(credentials: HACredentials): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials));
  }
}

export function loadCredentials(): HACredentials | null {
  if (typeof window === "undefined") {
    return null;
  }

  const stored = localStorage.getItem(CREDENTIALS_KEY);
  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored) as HACredentials;
    if (parsed.url && parsed.token) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearCredentials(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(CREDENTIALS_KEY);
  }
}

export function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateToken(token: string): boolean {
  // Long-lived access tokens are typically 183 characters
  // but we'll be lenient and just check for minimum length and no spaces
  return token.length >= 100 && !token.includes(" ");
}

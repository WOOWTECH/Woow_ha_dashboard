import {
  createConnection as haCreateConnection,
  Connection,
  ERR_CANNOT_CONNECT,
  ERR_INVALID_AUTH,
  ERR_CONNECTION_LOST,
  ERR_HASS_HOST_REQUIRED,
  ERR_INVALID_HTTPS_TO_HTTP,
} from "home-assistant-js-websocket";
import { createAuth } from "./auth";
import type { HAError } from "@/types/ha";

const CONNECTION_TIMEOUT = 10000; // 10 seconds

export async function createConnection(
  url: string,
  token: string
): Promise<Connection> {
  const auth = createAuth(url, token);

  const connectionPromise = haCreateConnection({ auth });

  // Add timeout
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error("CONNECTION_TIMEOUT"));
    }, CONNECTION_TIMEOUT);
  });

  return Promise.race([connectionPromise, timeoutPromise]);
}

export function parseConnectionError(error: unknown): HAError {
  if (error instanceof Error) {
    if (error.message === "CONNECTION_TIMEOUT") {
      return {
        type: "timeout",
        message: "Connection timed out. Is Home Assistant running?",
        recoverable: true,
      };
    }

    // Check for CORS errors
    if (
      error.message.includes("CORS") ||
      error.message.includes("NetworkError") ||
      error.message.includes("Failed to fetch")
    ) {
      return {
        type: "cors",
        message: "Connection blocked. Check Home Assistant CORS settings.",
        details:
          "Add your domain to the 'allowlist_external_urls' in configuration.yaml",
        recoverable: false,
      };
    }
  }

  // Handle numeric error codes from home-assistant-js-websocket
  if (typeof error === "number") {
    switch (error) {
      case ERR_CANNOT_CONNECT:
        return {
          type: "connection",
          message: "Cannot reach Home Assistant at this URL.",
          recoverable: true,
        };
      case ERR_INVALID_AUTH:
        return {
          type: "auth",
          message: "Invalid access token. Please check and re-enter.",
          recoverable: false,
        };
      case ERR_CONNECTION_LOST:
        return {
          type: "connection",
          message: "Connection lost. Reconnecting...",
          recoverable: true,
        };
      case ERR_HASS_HOST_REQUIRED:
        return {
          type: "connection",
          message: "Home Assistant URL is required.",
          recoverable: false,
        };
      case ERR_INVALID_HTTPS_TO_HTTP:
        return {
          type: "connection",
          message: "Cannot connect to HTTP from HTTPS page.",
          details: "Use HTTPS for your Home Assistant URL.",
          recoverable: false,
        };
    }
  }

  return {
    type: "connection",
    message: "An unexpected error occurred.",
    details: String(error),
    recoverable: true,
  };
}

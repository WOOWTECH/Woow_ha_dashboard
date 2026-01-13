"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import type {
  Connection,
  HassEntities,
  HAContextState,
  HAError,
  ConnectionStatus,
} from "@/types/ha";
import {
  createConnection,
  parseConnectionError,
  subscribeToEntities,
  callService as haCallService,
  loadCredentials,
  saveCredentials,
  clearCredentials,
} from "@/lib/ha";

const HAContext = createContext<HAContextState | null>(null);

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

interface HAProviderProps {
  children: React.ReactNode;
}

export function HAProvider({ children }: HAProviderProps) {
  const [connection, setConnection] = useState<Connection | null>(null);
  const [entities, setEntities] = useState<HassEntities>({});
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [error, setError] = useState<HAError | null>(null);

  const unsubscribeRef = useRef<(() => void) | null>(null);
  const credentialsRef = useRef<{ url: string; token: string } | null>(null);
  const retryCountRef = useRef(0);

  // Clean up subscription on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  // Try to reconnect with stored credentials on mount
  useEffect(() => {
    const stored = loadCredentials();
    if (stored) {
      credentialsRef.current = stored;
      connectInternal(stored.url, stored.token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connectInternal = useCallback(
    async (url: string, token: string): Promise<void> => {
      setStatus("connecting");
      setError(null);

      try {
        const conn = await createConnection(url, token);

        // Set up reconnection handler
        conn.addEventListener("disconnected", () => {
          setStatus("connecting");
        });

        conn.addEventListener("ready", () => {
          setStatus("connected");
          retryCountRef.current = 0;
        });

        // Subscribe to entities
        const unsubscribe = subscribeToEntities(conn, (newEntities) => {
          setEntities(newEntities);
        });

        unsubscribeRef.current = unsubscribe;
        setConnection(conn);
        setStatus("connected");
        retryCountRef.current = 0;

        // Save credentials on successful connection
        saveCredentials({ url, token });
        credentialsRef.current = { url, token };
      } catch (err) {
        const haError = parseConnectionError(err);
        setError(haError);
        setStatus("error");

        // Clear credentials if auth error
        if (haError.type === "auth") {
          clearCredentials();
          credentialsRef.current = null;
        }

        // Auto-retry for recoverable errors
        if (haError.recoverable && retryCountRef.current < MAX_RETRIES) {
          retryCountRef.current++;
          setTimeout(() => {
            if (credentialsRef.current) {
              connectInternal(credentialsRef.current.url, credentialsRef.current.token);
            }
          }, RETRY_DELAY);
        }
      }
    },
    []
  );

  const connect = useCallback(
    async (url: string, token: string): Promise<void> => {
      retryCountRef.current = 0;
      await connectInternal(url, token);
    },
    [connectInternal]
  );

  const disconnect = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    if (connection) {
      connection.close();
    }

    setConnection(null);
    setEntities({});
    setStatus("disconnected");
    setError(null);
    clearCredentials();
    credentialsRef.current = null;
  }, [connection]);

  const callService = useCallback(
    async (
      domain: string,
      service: string,
      data?: Record<string, unknown>,
      target?: { entity_id: string | string[] }
    ): Promise<void> => {
      if (!connection) {
        throw new Error("Not connected to Home Assistant");
      }

      try {
        await haCallService(connection, domain, service, data, target);
      } catch (err) {
        const serviceError: HAError = {
          type: "service",
          message: `Failed to call ${domain}.${service}`,
          details: err instanceof Error ? err.message : String(err),
          recoverable: true,
        };
        setError(serviceError);
        throw err;
      }
    },
    [connection]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const retry = useCallback(async () => {
    if (credentialsRef.current) {
      retryCountRef.current = 0;
      await connectInternal(credentialsRef.current.url, credentialsRef.current.token);
    }
  }, [connectInternal]);

  const value: HAContextState = {
    connection,
    entities,
    status,
    error,
    connect,
    disconnect,
    callService,
    clearError,
    retry,
  };

  return <HAContext.Provider value={value}>{children}</HAContext.Provider>;
}

export function useHAContext(): HAContextState {
  const context = useContext(HAContext);
  if (!context) {
    throw new Error("useHAContext must be used within a HAProvider");
  }
  return context;
}

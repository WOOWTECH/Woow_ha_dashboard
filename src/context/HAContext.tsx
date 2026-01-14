"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
} from "react";
import type {
  Connection,
  HassEntities,
  HassEntity,
  HassConfig,
  HAContextState,
  HAError,
  ConnectionStatus,
  DeviceRegistryEntry,
  AreaRegistryEntry,
  EntityRegistryEntry,
  RegistryMaps,
} from "@/types/ha";
import {
  createConnection,
  parseConnectionError,
  subscribeToEntities,
  callService as haCallService,
  loadCredentials,
  saveCredentials,
  clearCredentials,
  fetchRegistries,
  buildRegistryMaps,
} from "@/lib/ha";
import { useEntityStore } from "@/stores";

const HAContext = createContext<HAContextState | null>(null);

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

// Empty registry maps for initial state
const emptyRegistryMaps: RegistryMaps = {
  entityToDevice: new Map(),
  deviceToArea: new Map(),
  entityToArea: new Map(),
  entitiesByArea: new Map(),
  entitiesByDevice: new Map(),
  devicesByArea: new Map(),
};

interface HAProviderProps {
  children: React.ReactNode;
}

export function HAProvider({ children }: HAProviderProps) {
  // Connection state
  const [connection, setConnection] = useState<Connection | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [error, setError] = useState<HAError | null>(null);

  // Entity state
  const [entities, setEntities] = useState<HassEntities>({});

  // Registry state
  const [devices, setDevices] = useState<DeviceRegistryEntry[]>([]);
  const [areas, setAreas] = useState<AreaRegistryEntry[]>([]);
  const [entityRegistry, setEntityRegistry] = useState<EntityRegistryEntry[]>([]);
  const [registry, setRegistry] = useState<RegistryMaps>(emptyRegistryMaps);
  const [config, setConfig] = useState<HassConfig | null>(null);

  // Refs
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const credentialsRef = useRef<{ url: string; token: string } | null>(null);
  const retryCountRef = useRef(0);
  const connectionRef = useRef<Connection | null>(null);
  const eventListenersRef = useRef<{
    disconnected: (() => void) | null;
    ready: (() => void) | null;
  }>({ disconnected: null, ready: null });

  // Derived: Filter scenes, scripts, automations from entities
  const scenes = useMemo(() => {
    return Object.values(entities).filter((e) =>
      e.entity_id.startsWith("scene.")
    );
  }, [entities]);

  const scripts = useMemo(() => {
    return Object.values(entities).filter((e) =>
      e.entity_id.startsWith("script.")
    );
  }, [entities]);

  const automations = useMemo(() => {
    return Object.values(entities).filter((e) =>
      e.entity_id.startsWith("automation.")
    );
  }, [entities]);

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

  // Fetch registries after connection is established
  const loadRegistries = useCallback(async (conn: Connection) => {
    try {
      const registryData = await fetchRegistries(conn);
      setDevices(registryData.devices);
      setAreas(registryData.areas);
      setEntityRegistry(registryData.entityRegistry);
      setRegistry(registryData.registry);
      setConfig(registryData.config);
    } catch (err) {
      console.error("Failed to fetch registries:", err);
      // Non-fatal error, continue with empty registries
    }
  }, []);

  const connectInternal = useCallback(
    async (url: string, token: string): Promise<void> => {
      setStatus("connecting");
      setError(null);

      try {
        const conn = await createConnection(url, token);
        connectionRef.current = conn;

        // Clean up old event listeners before adding new ones
        if (connectionRef.current && eventListenersRef.current.disconnected) {
          connectionRef.current.removeEventListener("disconnected", eventListenersRef.current.disconnected);
        }
        if (connectionRef.current && eventListenersRef.current.ready) {
          connectionRef.current.removeEventListener("ready", eventListenersRef.current.ready);
        }

        // Set up reconnection handlers with stored references
        const disconnectedHandler = () => {
          setStatus("connecting");
        };
        const readyHandler = () => {
          setStatus("connected");
          retryCountRef.current = 0;
          // Refresh registries on reconnect
          loadRegistries(conn);
        };

        eventListenersRef.current = {
          disconnected: disconnectedHandler,
          ready: readyHandler,
        };

        conn.addEventListener("disconnected", disconnectedHandler);
        conn.addEventListener("ready", readyHandler);

        // Get entity store for syncing
        const entityStore = useEntityStore.getState();

        // Subscribe to entities - update both React state and Zustand store
        const unsubscribe = subscribeToEntities(conn, (newEntities) => {
          setEntities(newEntities);
          entityStore.setEntities(newEntities);
        });

        unsubscribeRef.current = unsubscribe;
        setConnection(conn);
        setStatus("connected");
        retryCountRef.current = 0;

        // Save credentials on successful connection
        saveCredentials({ url, token });
        credentialsRef.current = { url, token };

        // Fetch registries
        await loadRegistries(conn);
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
    [loadRegistries]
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

    // Clean up event listeners before closing connection
    if (connection) {
      if (eventListenersRef.current.disconnected) {
        connection.removeEventListener("disconnected", eventListenersRef.current.disconnected);
      }
      if (eventListenersRef.current.ready) {
        connection.removeEventListener("ready", eventListenersRef.current.ready);
      }
      connection.close();
    }

    eventListenersRef.current = { disconnected: null, ready: null };
    connectionRef.current = null;
    setConnection(null);
    setEntities({});
    useEntityStore.getState().reset();
    setDevices([]);
    setAreas([]);
    setEntityRegistry([]);
    setRegistry(emptyRegistryMaps);
    setConfig(null);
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

  const refreshRegistry = useCallback(async () => {
    if (connectionRef.current) {
      await loadRegistries(connectionRef.current);
    }
  }, [loadRegistries]);

  const value: HAContextState = {
    // Connection
    connection,
    status,
    error,

    // Entities
    entities,

    // Registry
    devices,
    areas,
    entityRegistry,
    registry,
    config,

    // Filtered collections
    scenes,
    scripts,
    automations,

    // Actions
    connect,
    disconnect,
    callService,
    clearError,
    retry,
    refreshRegistry,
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

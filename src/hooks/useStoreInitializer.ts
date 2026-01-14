"use client";

import { useEffect, useRef } from "react";
import type { Connection } from "home-assistant-js-websocket";
import { useRegistryStore, useHistoryStore, useUIStore } from "@/stores";

/**
 * Hook to initialize Zustand stores when HA connection is established
 */
export function useStoreInitializer(connection: Connection | null, status: string) {
  const initialized = useRef(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const fetchAll = useRegistryStore((s) => s.fetchAll);
  const subscribeToUpdates = useRegistryStore((s) => s.subscribeToUpdates);
  const resetRegistry = useRegistryStore((s) => s.reset);
  const resetHistory = useHistoryStore((s) => s.reset);
  const resetUI = useUIStore((s) => s.reset);

  useEffect(() => {
    if (connection && status === "connected" && !initialized.current) {
      initialized.current = true;

      // Fetch initial registry data
      fetchAll(connection).catch((error) => {
        console.error("Failed to fetch registries:", error);
      });

      // Subscribe to registry updates
      unsubscribeRef.current = subscribeToUpdates(connection);
    }

    // Cleanup on disconnect
    if (status === "disconnected" || status === "error") {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
      initialized.current = false;
      resetRegistry();
      resetHistory();
      resetUI();
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [connection, status, fetchAll, subscribeToUpdates, resetRegistry, resetHistory, resetUI]);
}

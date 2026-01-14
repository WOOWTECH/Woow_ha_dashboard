"use client";

import React from "react";
import { useUIStore } from "@/stores";
import { EntityMoreInfo } from "./entities/EntityMoreInfo";
import { DeviceMoreInfo } from "./devices/DeviceMoreInfo";

/**
 * ModalManager - Renders the appropriate modal based on UI store state
 */
export function ModalManager() {
  const activeModal = useUIStore((s) => s.activeModal);
  const closeModal = useUIStore((s) => s.closeModal);

  return (
    <>
      <EntityMoreInfo
        isOpen={activeModal === "entity"}
        onClose={closeModal}
      />
      <DeviceMoreInfo
        isOpen={activeModal === "device"}
        onClose={closeModal}
      />
    </>
  );
}

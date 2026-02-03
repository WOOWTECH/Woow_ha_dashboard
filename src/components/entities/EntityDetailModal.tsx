"use client";

import React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { HassEntity } from "@/types/ha";
import { EntityIcon } from "./EntityIcon";
import { LightControls } from "./controls/LightControls";
import { ClimateControls } from "./controls/ClimateControls";
import { MediaPlayerControls } from "./controls/MediaPlayerControls";
import { ActivatableControls } from "./controls/ActivatableControls";
import { SwitchControls } from "./controls/SwitchControls";
import { useEntityArea, useEntityDevice } from "@/hooks/useRegistry";
import { X, MapPin, Cpu, Clock } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface EntityDetailModalProps {
  entity: HassEntity | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EntityDetailModal({ entity, isOpen, onClose }: EntityDetailModalProps) {
  if (typeof window === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && entity && (
        <EntityDetailModalContent entity={entity} onClose={onClose} />
      )}
    </AnimatePresence>,
    document.body
  );
}

interface EntityDetailModalContentProps {
  entity: HassEntity;
  onClose: () => void;
}

function EntityDetailModalContent({ entity, onClose }: EntityDetailModalContentProps) {
  const area = useEntityArea(entity.entity_id);
  const device = useEntityDevice(entity.entity_id);

  const domain = entity.entity_id.split(".")[0];
  const friendlyName = entity.attributes.friendly_name || entity.entity_id;
  const isUnavailable = entity.state === "unavailable";

  // Format last changed time
  const lastChanged = entity.last_changed
    ? new Date(entity.last_changed).toLocaleString()
    : "Unknown";

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
      >
        <div
          className="w-full max-w-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-transparent rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] overflow-hidden pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-bg-secondary">
                <EntityIcon entity={entity} size="lg" />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">{friendlyName}</h2>
                <p className="text-sm text-text-secondary">{entity.entity_id}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4">
            {/* State Display */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-bg-secondary">
              <span className="text-sm text-text-secondary">Current State</span>
              <span
                className={cn(
                  "font-medium",
                  isUnavailable ? "text-yellow-500" : "text-text-primary"
                )}
              >
                {entity.state}
              </span>
            </div>

            {/* Domain-specific Controls */}
            {!isUnavailable && (
              <div className="py-2">
                <DomainControls entity={entity} domain={domain} />
              </div>
            )}

            {/* Entity Info */}
            <div className="space-y-2 pt-3 mt-3 bg-black/[0.02] dark:bg-white/[0.02] -mx-4 px-4 pb-3">
              {area && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-text-secondary" />
                  <span className="text-text-secondary">Area:</span>
                  <span className="text-text-primary">{area.name}</span>
                </div>
              )}
              {device && (
                <div className="flex items-center gap-2 text-sm">
                  <Cpu className="w-4 h-4 text-text-secondary" />
                  <span className="text-text-secondary">Device:</span>
                  <span className="text-text-primary">
                    {device.name_by_user || device.name || device.id}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-text-secondary" />
                <span className="text-text-secondary">Last changed:</span>
                <span className="text-text-primary">{lastChanged}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

interface DomainControlsProps {
  entity: HassEntity;
  domain: string;
}

function DomainControls({ entity, domain }: DomainControlsProps) {
  switch (domain) {
    case "light":
      return <LightControls entity={entity} />;
    case "climate":
      return <ClimateControls entity={entity} />;
    case "media_player":
      return <MediaPlayerControls entity={entity} />;
    case "scene":
    case "script":
      return <ActivatableControls entity={entity} />;
    case "switch":
    case "input_boolean":
    case "fan":
      return <SwitchControls entity={entity} />;
    default:
      return null;
  }
}

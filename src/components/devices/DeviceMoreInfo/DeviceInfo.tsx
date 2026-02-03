"use client";

import React, { useState } from "react";
import type { DeviceRegistryEntry } from "@/stores/types";
import { ChevronDown, ChevronRight, Copy, Check, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface DeviceInfoProps {
  device: DeviceRegistryEntry;
  className?: string;
}

export function DeviceInfo({ device, className }: DeviceInfoProps) {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const infoItems = [
    { key: "manufacturer", label: "Manufacturer", value: device.manufacturer },
    { key: "model", label: "Model", value: device.model },
    { key: "sw_version", label: "Firmware", value: device.sw_version },
    { key: "hw_version", label: "Hardware Version", value: device.hw_version },
    { key: "serial_number", label: "Serial Number", value: device.serial_number },
  ].filter((item) => item.value);

  const identifiers = device.identifiers || [];
  const connections = device.connections || [];

  return (
    <div className={cn("rounded-[20px] bg-white/50 dark:bg-slate-800/50 overflow-hidden", className)}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
      >
        <span className="text-sm font-medium text-text-primary">Device Information</span>
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-text-secondary" />
        ) : (
          <ChevronRight className="w-4 h-4 text-text-secondary" />
        )}
      </button>

      {/* Content */}
      {expanded && (
        <div className="p-3 space-y-3">
          {/* Main Info */}
          {infoItems.map((item) => (
            <InfoRow
              key={item.key}
              label={item.label}
              value={item.value!}
              copied={copied === item.key}
              onCopy={() => handleCopy(item.key, item.value!)}
            />
          ))}

          {/* Configuration URL */}
          {device.configuration_url && (
            <div className="flex items-center justify-between group">
              <span className="text-xs text-text-secondary">Configuration</span>
              <a
                href={device.configuration_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent hover:underline flex items-center gap-1"
              >
                Open
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Identifiers */}
          {identifiers.length > 0 && (
            <div className="pt-3 mt-3 bg-black/[0.02] dark:bg-white/[0.02] -mx-3 px-3 pb-3">
              <p className="text-xs text-text-secondary mb-2">Identifiers</p>
              {identifiers.map(([domain, id], i) => (
                <InfoRow
                  key={`id-${i}`}
                  label={domain}
                  value={id}
                  copied={copied === `id-${i}`}
                  onCopy={() => handleCopy(`id-${i}`, id)}
                />
              ))}
            </div>
          )}

          {/* Connections */}
          {connections.length > 0 && (
            <div className="pt-3 mt-3 bg-black/[0.02] dark:bg-white/[0.02] -mx-3 px-3 pb-3">
              <p className="text-xs text-text-secondary mb-2">Connections</p>
              {connections.map(([type, value], i) => (
                <InfoRow
                  key={`conn-${i}`}
                  label={type}
                  value={value}
                  copied={copied === `conn-${i}`}
                  onCopy={() => handleCopy(`conn-${i}`, value)}
                />
              ))}
            </div>
          )}

          {/* Device ID */}
          <div className="pt-3 mt-3 bg-black/[0.03] dark:bg-white/[0.03] -mx-3 px-3 pb-3">
            <InfoRow
              label="Device ID"
              value={device.id}
              copied={copied === "device_id"}
              onCopy={() => handleCopy("device_id", device.id)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}

function InfoRow({ label, value, copied, onCopy }: InfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-2 group">
      <span className="text-xs text-text-secondary capitalize">{label}</span>
      <div className="flex items-center gap-1">
        <span className="text-xs text-text-primary text-right truncate max-w-[200px]">
          {value}
        </span>
        <button
          onClick={onCopy}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-bg-secondary rounded"
          title="Copy"
        >
          {copied ? (
            <Check className="w-3 h-3 text-green-500" />
          ) : (
            <Copy className="w-3 h-3 text-text-secondary" />
          )}
        </button>
      </div>
    </div>
  );
}

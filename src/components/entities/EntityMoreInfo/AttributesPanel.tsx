"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import type { HassEntity } from "@/types/ha";
import { ChevronDown, ChevronRight, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Safely stringify a value with circular reference protection
 */
function safeStringify(value: unknown, indent?: number): string {
  const seen = new WeakSet();
  return JSON.stringify(
    value,
    (_key, val) => {
      if (typeof val === "object" && val !== null) {
        if (seen.has(val)) {
          return "[Circular]";
        }
        seen.add(val);
      }
      return val;
    },
    indent
  );
}

interface AttributesPanelProps {
  entity: HassEntity;
  className?: string;
}

export function AttributesPanel({ entity, className }: AttributesPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const attributes = Object.entries(entity.attributes).filter(
    ([key]) => !key.startsWith("_") // Filter private attributes
  );

  const handleCopy = async (key: string, value: unknown) => {
    const textValue = typeof value === "object" ? safeStringify(value, 2) : String(value);
    await navigator.clipboard.writeText(textValue);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return "—";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (typeof value === "object") return safeStringify(value);
    return String(value);
  };

  // Important attributes to show always
  const importantKeys = ["friendly_name", "device_class", "unit_of_measurement", "icon"];
  const importantAttrs = attributes.filter(([key]) => importantKeys.includes(key));
  const otherAttrs = attributes.filter(([key]) => !importantKeys.includes(key));

  return (
    <div className={cn("rounded-[20px] bg-white/50 dark:bg-slate-800/50 overflow-hidden", className)}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
      >
        <span className="text-sm font-medium text-text-primary">Attributes</span>
        <div className="flex items-center gap-2 text-text-secondary">
          <span className="text-xs">{attributes.length} attributes</span>
          {expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Content */}
      {expanded && (
        <div>
          {/* Important attributes */}
          {importantAttrs.length > 0 && (
            <div className="p-3 space-y-2 bg-transparent">
              {importantAttrs.map(([key, value]) => (
                <AttributeRow
                  key={key}
                  attrKey={key}
                  value={value}
                  copied={copied === key}
                  onCopy={() => handleCopy(key, value)}
                  formatValue={formatValue}
                />
              ))}
            </div>
          )}

          {/* Other attributes */}
          {otherAttrs.length > 0 && (
            <div className="p-3 space-y-2 bg-black/[0.02] dark:bg-white/[0.02]">
              <p className="text-xs text-text-secondary mb-2">Other attributes</p>
              {otherAttrs.map(([key, value]) => (
                <AttributeRow
                  key={key}
                  attrKey={key}
                  value={value}
                  copied={copied === key}
                  onCopy={() => handleCopy(key, value)}
                  formatValue={formatValue}
                />
              ))}
            </div>
          )}

          {/* Entity ID */}
          <div className="p-3 bg-black/[0.03] dark:bg-white/[0.03]">
            <AttributeRow
              attrKey="entity_id"
              value={entity.entity_id}
              copied={copied === "entity_id"}
              onCopy={() => handleCopy("entity_id", entity.entity_id)}
              formatValue={formatValue}
            />
            <AttributeRow
              attrKey="last_changed"
              value={format(new Date(entity.last_changed), "MMM d, yyyy HH:mm:ss")}
              copied={copied === "last_changed"}
              onCopy={() => handleCopy("last_changed", entity.last_changed)}
              formatValue={formatValue}
              className="mt-2"
            />
            <AttributeRow
              attrKey="last_updated"
              value={format(new Date(entity.last_updated), "MMM d, yyyy HH:mm:ss")}
              copied={copied === "last_updated"}
              onCopy={() => handleCopy("last_updated", entity.last_updated)}
              formatValue={formatValue}
              className="mt-2"
            />
          </div>
        </div>
      )}
    </div>
  );
}

interface AttributeRowProps {
  attrKey: string;
  value: unknown;
  copied: boolean;
  onCopy: () => void;
  formatValue: (value: unknown) => string;
  className?: string;
}

function AttributeRow({
  attrKey,
  value,
  copied,
  onCopy,
  formatValue,
  className,
}: AttributeRowProps) {
  const displayKey = attrKey.replace(/_/g, " ");
  const displayValue = formatValue(value);
  const isLongValue = displayValue.length > 50;

  return (
    <div className={cn("flex items-start gap-2 group", className)}>
      <span className="text-xs text-text-secondary capitalize min-w-[100px] flex-shrink-0">
        {displayKey}:
      </span>
      <span
        className={cn(
          "text-xs text-text-primary flex-1",
          isLongValue && "break-all"
        )}
      >
        {displayValue}
      </span>
      <button
        onClick={onCopy}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-bg-secondary rounded"
        title="Copy value"
      >
        {copied ? (
          <Check className="w-3 h-3 text-green-500" />
        ) : (
          <Copy className="w-3 h-3 text-text-secondary" />
        )}
      </button>
    </div>
  );
}

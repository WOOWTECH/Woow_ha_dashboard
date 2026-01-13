"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { ChevronDown } from "lucide-react";

interface DomainSectionProps {
  title: string;
  icon: React.ReactNode;
  count: number;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export function DomainSection({
  title,
  icon,
  count,
  children,
  defaultExpanded = true,
}: DomainSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (count === 0) return null;

  return (
    <section className="mb-8">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 mb-4 group"
      >
        <span className="text-text-secondary">{icon}</span>
        <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-bg-secondary text-text-secondary">
          {count}
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-text-secondary transition-transform",
            expanded && "rotate-180"
          )}
        />
      </button>

      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {children}
        </div>
      )}
    </section>
  );
}

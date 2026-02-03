"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import {
  TimeRangePicker,
  TimeRange,
  getTimeRangeFromPreset,
} from "@/components/shared/TimeRangePicker";
import { useLogbook, LogbookEntry, getDomainFromEntityId } from "./useLogbook";
import { ActivityFeed } from "./ActivityFeed";
import { ActivityItem } from "./ActivityItem";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  Activity as ActivityIcon,
  RefreshCw,
  AlertCircle,
  Search,
  X,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import Fuse from "fuse.js";

const STORAGE_KEY_RANGE = "ha-dashboard-activity-range";

// Common domains to filter by
const DOMAIN_FILTERS = [
  { value: "", label: "All Domains" },
  { value: "light", label: "Lights" },
  { value: "switch", label: "Switches" },
  { value: "sensor", label: "Sensors" },
  { value: "binary_sensor", label: "Binary Sensors" },
  { value: "automation", label: "Automations" },
  { value: "script", label: "Scripts" },
  { value: "climate", label: "Climate" },
  { value: "media_player", label: "Media Players" },
  { value: "person", label: "People" },
];

export function ActivityView() {
  const { connection } = useHomeAssistant();

  // Time range
  const [timeRange, setTimeRange] = useState<TimeRange>(() =>
    getTimeRangeFromPreset("24h")
  );

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  // Load persisted time range
  useEffect(() => {
    try {
      const savedRange = localStorage.getItem(STORAGE_KEY_RANGE);
      if (savedRange) {
        const preset = savedRange as TimeRange["preset"];
        if (["1h", "6h", "24h", "7d", "30d"].includes(preset)) {
          setTimeRange(getTimeRangeFromPreset(preset));
        }
      }
    } catch (err) {
      console.error("Failed to load activity settings:", err);
    }
  }, []);

  const handleTimeRangeChange = useCallback((range: TimeRange) => {
    setTimeRange(range);
    localStorage.setItem(STORAGE_KEY_RANGE, range.preset);
  }, []);

  // Fetch logbook
  const { entries, loading, error, refetch } = useLogbook(
    connection,
    timeRange.start,
    timeRange.end
  );

  // Fuse.js instance for fuzzy search
  const fuse = useMemo(() => new Fuse(entries, {
    keys: ["name", "entity_id", "message"],
    threshold: 0.4,
    includeScore: true,
  }), [entries]);

  // Filter entries
  const filteredEntries = useMemo(() => {
    let result = entries;

    // Domain filter
    if (domainFilter) {
      result = result.filter((entry) => {
        const domain = entry.domain || getDomainFromEntityId(entry.entity_id);
        return domain === domainFilter;
      });
    }

    // Search filter
    if (debouncedSearch.trim()) {
      const searchResults = fuse.search(debouncedSearch);
      const searchIds = new Set(searchResults.map((r) => r.item.when + r.item.entity_id));
      result = result.filter((entry) => searchIds.has(entry.when + entry.entity_id));
    }

    return result;
  }, [entries, domainFilter, debouncedSearch, fuse]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02]">
        <h1 className="text-xl font-bold text-text-primary">Activity</h1>
        <button
          onClick={() => refetch()}
          disabled={loading}
          className={cn(
            "p-2 rounded-lg hover:bg-bg-secondary transition-colors",
            loading && "opacity-50"
          )}
          title="Refresh"
        >
          <RefreshCw
            className={cn("w-5 h-5 text-text-secondary", loading && "animate-spin")}
          />
        </button>
      </div>

      {/* Filters */}
      <div className="p-4 bg-black/[0.03] dark:bg-white/[0.03]">
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activity..."
              className="w-full pl-10 pr-8 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-accent/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4 text-text-secondary hover:text-text-primary" />
              </button>
            )}
          </div>

          {/* Domain Filter */}
          <div className="relative">
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-transparent bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent/50 cursor-pointer"
            >
              {DOMAIN_FILTERS.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none" />
          </div>

          {/* Time Range */}
          <div className="relative">
            <TimeRangePicker
              value={timeRange}
              onChange={handleTimeRangeChange}
            />
          </div>
        </div>

        {/* Results count */}
        <div className="mt-2 text-xs text-text-secondary">
          {loading ? (
            "Loading..."
          ) : (
            <>
              {filteredEntries.length} event{filteredEntries.length !== 1 ? "s" : ""}
              {filteredEntries.length !== entries.length && (
                <span> (filtered from {entries.length})</span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {/* Error */}
        {error && (
          <div className="m-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="w-8 h-8 text-accent animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredEntries.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <ActivityIcon className="w-12 h-12 text-text-secondary mb-4" />
            <h2 className="text-lg font-semibold text-text-primary mb-2">
              No Activity Found
            </h2>
            <p className="text-text-secondary max-w-md">
              {entries.length > 0
                ? "No events match your current filters. Try adjusting the search or domain filter."
                : "No activity events found for the selected time range. Try expanding the time range."}
            </p>
          </div>
        )}

        {/* Activity Feed */}
        {!loading && filteredEntries.length > 0 && (
          <ActivityFeed entries={filteredEntries} />
        )}
      </div>
    </div>
  );
}

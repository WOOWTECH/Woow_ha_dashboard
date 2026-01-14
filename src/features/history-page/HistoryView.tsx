"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { EntitySelector, EntityOption } from "./EntitySelector";
import {
  TimeRangePicker,
  TimeRange,
  getTimeRangeFromPreset,
} from "@/components/shared/TimeRangePicker";
import { useMultiEntityHistory, isNumericHistory } from "./useMultiEntityHistory";
import { MultiLineChart } from "./MultiLineChart";
import { StateTimeline } from "@/components/history/StateTimeline";
import { Clock, RefreshCw, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const STORAGE_KEY_SELECTED = "ha-dashboard-history-selected";
const STORAGE_KEY_RANGE = "ha-dashboard-history-range";

export function HistoryView() {
  const { entities, connection } = useHomeAssistant();

  // Selected entities
  const [selectedEntityIds, setSelectedEntityIds] = useState<string[]>([]);

  // Time range
  const [timeRange, setTimeRange] = useState<TimeRange>(() =>
    getTimeRangeFromPreset("24h")
  );

  // Load persisted settings
  useEffect(() => {
    try {
      const savedSelected = localStorage.getItem(STORAGE_KEY_SELECTED);
      const savedRange = localStorage.getItem(STORAGE_KEY_RANGE);

      if (savedSelected) {
        const parsed = JSON.parse(savedSelected);
        if (Array.isArray(parsed)) {
          setSelectedEntityIds(parsed);
        }
      }

      if (savedRange) {
        const preset = savedRange as TimeRange["preset"];
        if (["1h", "6h", "24h", "7d", "30d"].includes(preset)) {
          setTimeRange(getTimeRangeFromPreset(preset));
        }
      }
    } catch (err) {
      console.error("Failed to load history settings:", err);
    }
  }, []);

  // Save settings
  const handleSelectedChange = useCallback((ids: string[]) => {
    setSelectedEntityIds(ids);
    localStorage.setItem(STORAGE_KEY_SELECTED, JSON.stringify(ids));
  }, []);

  const handleTimeRangeChange = useCallback((range: TimeRange) => {
    setTimeRange(range);
    localStorage.setItem(STORAGE_KEY_RANGE, range.preset);
  }, []);

  // Build entity options for selector
  const entityOptions: EntityOption[] = useMemo(() => {
    return Object.values(entities).map((entity) => ({
      entityId: entity.entity_id,
      friendlyName: entity.attributes.friendly_name || entity.entity_id,
      domain: entity.entity_id.split(".")[0],
    }));
  }, [entities]);

  // Entity names map
  const entityNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const entity of Object.values(entities)) {
      names[entity.entity_id] =
        entity.attributes.friendly_name || entity.entity_id;
    }
    return names;
  }, [entities]);

  // Fetch histories
  const { histories, loading, error, refetch } = useMultiEntityHistory(
    connection,
    selectedEntityIds,
    timeRange.start,
    timeRange.end
  );

  // Separate numeric and non-numeric histories
  const { numericHistories, binaryHistories } = useMemo(() => {
    const numeric = histories.filter((h) => isNumericHistory(h.states));
    const binary = histories.filter((h) => !isNumericHistory(h.states));
    return { numericHistories: numeric, binaryHistories: binary };
  }, [histories]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h1 className="text-xl font-bold text-text-primary">History</h1>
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

      {/* Controls */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex items-start gap-4">
          <EntitySelector
            entities={entityOptions}
            selected={selectedEntityIds}
            onChange={handleSelectedChange}
            maxSelection={10}
            placeholder="Select entities to compare..."
            className="flex-1"
          />
          <div className="relative">
            <TimeRangePicker
              value={timeRange}
              onChange={handleTimeRangeChange}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {/* Error */}
        {error && (
          <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {selectedEntityIds.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Clock className="w-12 h-12 text-text-secondary mb-4" />
            <h2 className="text-lg font-semibold text-text-primary mb-2">
              Select Entities
            </h2>
            <p className="text-text-secondary max-w-md">
              Choose up to 10 entities to compare their history on a chart.
              Select sensors, lights, switches, or any other entity type.
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && selectedEntityIds.length > 0 && (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="w-8 h-8 text-accent animate-spin" />
          </div>
        )}

        {/* Charts */}
        {!loading && selectedEntityIds.length > 0 && (
          <div className="space-y-6">
            {/* Numeric Chart */}
            {numericHistories.length > 0 && (
              <div className="bg-bg-card rounded-lg border border-border p-4">
                <h3 className="text-sm font-medium text-text-primary mb-4">
                  Numeric Values
                </h3>
                <MultiLineChart
                  histories={numericHistories}
                  entityNames={entityNames}
                  height={350}
                />
              </div>
            )}

            {/* Binary/State Timelines */}
            {binaryHistories.length > 0 && (
              <div className="bg-bg-card rounded-lg border border-border p-4">
                <h3 className="text-sm font-medium text-text-primary mb-4">
                  State Timelines
                </h3>
                <div className="space-y-4">
                  {binaryHistories.map((history) => (
                    <div key={history.entityId}>
                      <div className="text-sm text-text-secondary mb-2">
                        {entityNames[history.entityId] || history.entityId}
                      </div>
                      <StateTimeline
                        states={history.states}
                        height={32}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Data */}
            {histories.length > 0 &&
              numericHistories.length === 0 &&
              binaryHistories.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <AlertCircle className="w-12 h-12 text-text-secondary mb-4" />
                  <h2 className="text-lg font-semibold text-text-primary mb-2">
                    No History Data
                  </h2>
                  <p className="text-text-secondary">
                    No history data available for the selected time range.
                  </p>
                </div>
              )}
          </div>
        )}
      </div>
    </div>
  );
}

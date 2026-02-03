"use client";

import { useState, useMemo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { useHistory } from "@/hooks/useHistory";
import { HistoryChart } from "@/components/charts";
import { DateRangePicker } from "./DateRangePicker";
import { EntitySelector } from "./EntitySelector";
import { Clock, RefreshCw } from "lucide-react";

export function HistoryView() {
  const { entities, connection } = useHomeAssistant();

  // Date range state
  const [startDate, setStartDate] = useState(
    () => new Date(Date.now() - 24 * 60 * 60 * 1000)
  );
  const [endDate, setEndDate] = useState(() => new Date());

  // Selected entities state
  const [selectedEntityIds, setSelectedEntityIds] = useState<string[]>([]);

  // Get entity metadata for history
  const entityMeta = useMemo(() => {
    const meta: Record<string, { name?: string; unit?: string }> = {};
    selectedEntityIds.forEach((id) => {
      const entity = entities[id];
      if (entity) {
        meta[id] = {
          name: entity.attributes.friendly_name as string | undefined,
          unit: entity.attributes.unit_of_measurement as string | undefined,
        };
      }
    });
    return meta;
  }, [entities, selectedEntityIds]);

  // Fetch history data
  const { history, loading, error, refetch } = useHistory(
    connection,
    selectedEntityIds,
    startDate,
    endDate,
    { entityMeta }
  );

  const handleRangeChange = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent/10">
            <Clock className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-text-primary">History</h1>
            <p className="text-sm text-text-secondary">
              View historical data for your entities
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onRangeChange={handleRangeChange}
          />

          <button
            onClick={refetch}
            disabled={loading || selectedEntityIds.length === 0}
            className="p-2 rounded-lg bg-bg-secondary hover:bg-bg-tertiary
                       text-text-secondary hover:text-text-primary
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transition-colors"
            title="Refresh data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Entity Selector */}
      <div className="rounded-[20px] p-4 border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]">
        <h2 className="text-sm font-medium text-text-primary mb-3">
          Select Entities
        </h2>
        <EntitySelector
          entities={entities}
          selectedEntityIds={selectedEntityIds}
          onSelectionChange={setSelectedEntityIds}
          maxEntities={10}
        />
      </div>

      {/* Chart Section */}
      <div className="rounded-[20px] p-4 border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-text-primary">
            History Chart
          </h2>
          {history.length > 0 && !loading && (
            <span className="text-xs text-text-tertiary">
              Showing {getTotalDataPoints(history)} data points
            </span>
          )}
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center py-12">
            <svg
              className="w-12 h-12 text-red-500 mb-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p className="text-text-secondary">Failed to load history</p>
            <p className="text-xs text-text-tertiary mt-1">{error}</p>
            <button
              onClick={refetch}
              className="mt-4 px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : selectedEntityIds.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <svg
              className="w-12 h-12 text-text-tertiary mb-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <p className="text-text-secondary">No entities selected</p>
            <p className="text-xs text-text-tertiary mt-1">
              Add entities above to view their history
            </p>
          </div>
        ) : (
          <HistoryChart
            entities={history}
            height={400}
            loading={loading}
            showLegend={history.length > 1}
            showGrid={true}
          />
        )}
      </div>

      {/* Stats Summary */}
      {history.length > 0 && !loading && !error && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {history.map((entityHistory) => (
            <EntityStatCard
              key={entityHistory.entity_id}
              name={entityHistory.name || entityHistory.entity_id}
              data={entityHistory.data}
              unit={entityHistory.unit}
              isContinuous={entityHistory.isContinuous}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface EntityStatCardProps {
  name: string;
  data: { value: number | null; state: string }[];
  unit?: string;
  isContinuous: boolean;
}

function EntityStatCard({ name, data, unit, isContinuous }: EntityStatCardProps) {
  const stats = useMemo(() => {
    const values = data.map((d) => d.value).filter((v): v is number => v !== null);

    if (values.length === 0) {
      return { min: "N/A", max: "N/A", avg: "N/A", changes: data.length };
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;

    const format = (n: number) => (Number.isInteger(n) ? n.toString() : n.toFixed(1));

    return {
      min: format(min),
      max: format(max),
      avg: format(avg),
      changes: data.length,
    };
  }, [data]);

  return (
    <div className="rounded-[20px] p-4 border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]">
      <h3 className="text-sm font-medium text-text-primary truncate mb-3">
        {name}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-text-tertiary">Min</p>
          <p className="text-sm font-medium text-text-primary">
            {stats.min} {unit && stats.min !== "N/A" ? unit : ""}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-tertiary">Max</p>
          <p className="text-sm font-medium text-text-primary">
            {stats.max} {unit && stats.max !== "N/A" ? unit : ""}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-tertiary">Average</p>
          <p className="text-sm font-medium text-text-primary">
            {stats.avg} {unit && stats.avg !== "N/A" ? unit : ""}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-tertiary">Changes</p>
          <p className="text-sm font-medium text-text-primary">{stats.changes}</p>
        </div>
      </div>
    </div>
  );
}

function getTotalDataPoints(history: { data: unknown[] }[]): number {
  return history.reduce((total, entity) => total + entity.data.length, 0);
}

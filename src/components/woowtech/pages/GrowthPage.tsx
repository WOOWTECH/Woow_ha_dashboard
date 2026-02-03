"use client";

import React from "react";
import {
  WoowLayout,
  WoowSidebar,
  WoowTabs,
  GlassCard,
  GlassCardTitle,
  GlassCardDescription,
  WoowButton,
  WoowInput,
  WoowDateInput,
  ProfileBadge,
} from "@/components/woowtech";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "Activity", value: "activity" },
  { label: "Records", value: "records" },
  { label: "Growth", value: "growth" },
  { label: "Analytics", value: "analytics" },
];

// Chart Toggle Component
interface ChartToggleProps {
  options: { label: string; value: string }[];
  activeValue: string;
  onChange: (value: string) => void;
}

function ChartToggle({ options, activeValue, onChange }: ChartToggleProps) {
  return (
    <div className="flex items-center gap-1 p-1 bg-white/50 rounded-full">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
            activeValue === option.value
              ? "bg-[#6183FC] text-white"
              : "text-[#646262] hover:text-[#212121]"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

// Simple Weight Chart Component (SVG-based)
function WeightChart() {
  // WHO percentile data points (simplified)
  const chartHeight = 280;
  const chartWidth = 500;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };

  // Sample data points
  const childData = [
    { month: 0, weight: 3.3 },
    { month: 3, weight: 5.8 },
    { month: 6, weight: 7.5 },
    { month: 9, weight: 8.8 },
    { month: 12, weight: 9.6 },
    { month: 15, weight: 10.5 },
    { month: 18, weight: 12.2 },
  ];

  // Scale functions
  const xScale = (month: number) =>
    padding.left + (month / 24) * (chartWidth - padding.left - padding.right);
  const yScale = (weight: number) =>
    chartHeight - padding.bottom - ((weight - 0) / 14) * (chartHeight - padding.top - padding.bottom);

  // Generate path for child data
  const childPath = childData
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xScale(d.month)} ${yScale(d.weight)}`)
    .join(" ");

  // Percentile curves (simplified)
  const p50 = [
    { month: 0, weight: 3.3 },
    { month: 6, weight: 7.6 },
    { month: 12, weight: 9.6 },
    { month: 18, weight: 10.9 },
    { month: 24, weight: 12.2 },
  ];

  const p15 = p50.map((d) => ({ ...d, weight: d.weight * 0.88 }));
  const p85 = p50.map((d) => ({ ...d, weight: d.weight * 1.12 }));

  const generatePath = (data: typeof p50) =>
    data.map((d, i) => `${i === 0 ? "M" : "L"} ${xScale(d.month)} ${yScale(d.weight)}`).join(" ");

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto">
        {/* Grid lines */}
        {[0, 2, 4, 6, 8, 10, 12, 14].map((w) => (
          <g key={w}>
            <line
              x1={padding.left}
              y1={yScale(w)}
              x2={chartWidth - padding.right}
              y2={yScale(w)}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
            <text
              x={padding.left - 10}
              y={yScale(w)}
              textAnchor="end"
              alignmentBaseline="middle"
              fontSize="10"
              fill="#646262"
            >
              {w}kg
            </text>
          </g>
        ))}

        {/* X-axis labels */}
        {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((m) => (
          <text
            key={m}
            x={xScale(m)}
            y={chartHeight - 10}
            textAnchor="middle"
            fontSize="10"
            fill="#646262"
          >
            {m}
          </text>
        ))}
        <text
          x={chartWidth / 2}
          y={chartHeight - 0}
          textAnchor="middle"
          fontSize="11"
          fill="#646262"
        >
          Months
        </text>

        {/* Percentile curves */}
        <path d={generatePath(p85)} fill="none" stroke="#e5e7eb" strokeWidth="1.5" strokeDasharray="4,4" />
        <path d={generatePath(p50)} fill="none" stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="4,4" />
        <path d={generatePath(p15)} fill="none" stroke="#e5e7eb" strokeWidth="1.5" strokeDasharray="4,4" />

        {/* Child data line */}
        <path d={childPath} fill="none" stroke="#6183FC" strokeWidth="2.5" />

        {/* Data points */}
        {childData.map((d, i) => (
          <circle
            key={i}
            cx={xScale(d.month)}
            cy={yScale(d.weight)}
            r="5"
            fill="#6183FC"
            stroke="white"
            strokeWidth="2"
          />
        ))}

        {/* Tooltip for last point */}
        <g transform={`translate(${xScale(18)}, ${yScale(12.2) - 45})`}>
          <rect x="-40" y="0" width="80" height="50" rx="8" fill="#374151" />
          <text x="0" y="15" textAnchor="middle" fontSize="11" fill="white" fontWeight="bold">
            18
          </text>
          <text x="0" y="28" textAnchor="middle" fontSize="9" fill="#9ca3af">
            85th %: 12.2
          </text>
          <text x="0" y="40" textAnchor="middle" fontSize="9" fill="#9ca3af">
            Average: 10.9
          </text>
        </g>
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-4 justify-center text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-gray-300" style={{ borderStyle: "dashed" }} />
          <span className="text-[#646262]">15th %</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-gray-400" style={{ borderStyle: "dashed" }} />
          <span className="text-[#646262]">Average</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-[#6183FC]" />
          <span className="text-[#646262]">Child Data</span>
        </div>
      </div>
    </div>
  );
}

interface GrowthPageProps {
  babyName?: string;
  babyId?: string;
  onNavigate?: (path: string) => void;
}

export function GrowthPage({
  babyName = "11233",
  babyId = "11233",
  onNavigate,
}: GrowthPageProps) {
  const [activeNav, setActiveNav] = React.useState("/growth");
  const [activeTab, setActiveTab] = React.useState("growth");
  const [chartType, setChartType] = React.useState("weight");
  const [formData, setFormData] = React.useState({
    date: new Date().toISOString().split("T")[0],
    height: "",
    weight: "",
    customMeasurement: "",
  });

  const handleNavigate = (path: string) => {
    setActiveNav(path);
    onNavigate?.(path);
  };

  return (
    <WoowLayout
      sidebar={
        <WoowSidebar
          activeItem={activeNav}
          onNavigate={handleNavigate}
          userName={babyName}
          notificationCount={1}
        />
      }
    >
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-6">
        <WoowTabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        <ProfileBadge name={babyName} subtitle="Switch Baby" onClick={() => {}} />
      </div>

      {/* Page Header */}
      <GlassCard variant="solid" padding="lg" className="mb-6">
        <GlassCardTitle size="xl">Growth Tracker</GlassCardTitle>
        <GlassCardDescription className="mt-1">
          Track height and weight against WHO standards for{" "}
          <span className="text-[#6183FC] font-medium">{babyId}</span>.
        </GlassCardDescription>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2">
          <GlassCard padding="lg">
            <div className="flex items-center justify-between mb-6">
              <GlassCardTitle size="lg">Weight Curve</GlassCardTitle>
              <ChartToggle
                options={[
                  { label: "Weight", value: "weight" },
                  { label: "Height", value: "height" },
                ]}
                activeValue={chartType}
                onChange={setChartType}
              />
            </div>
            <WeightChart />
          </GlassCard>
        </div>

        {/* Add Record Form */}
        <div>
          <GlassCard padding="lg">
            <GlassCardTitle size="lg" className="mb-6">Add Record</GlassCardTitle>

            <div className="space-y-4">
              <WoowDateInput
                label="Date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />

              <WoowInput
                label="Height (cm)"
                placeholder="e.g. 75"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
              />

              <WoowInput
                label="Weight (kg)"
                placeholder="e.g. 9.5"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              />

              <div className="pt-2">
                <p className="text-sm font-medium text-[#212121] mb-2">Custom Measurements</p>
                <WoowInput
                  placeholder="Save new metric type (e.g. Foot Size)..."
                  value={formData.customMeasurement}
                  onChange={(e) => setFormData({ ...formData, customMeasurement: e.target.value })}
                />
              </div>

              <WoowButton fullWidth className="mt-4">
                Save Record
              </WoowButton>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* History Section */}
      <GlassCard padding="lg" className="mt-6">
        <GlassCardTitle size="lg" className="mb-4">History</GlassCardTitle>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200/50">
                <th className="text-left py-3 px-4 text-sm font-medium text-[#646262]">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#646262]">Age</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#646262]">Weight</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#646262]">Height</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#646262]">Percentile</th>
              </tr>
            </thead>
            <tbody>
              {[
                { date: "Jan 16, 2026", age: "18m", weight: "12.2 kg", height: "82 cm", percentile: "85th" },
                { date: "Dec 16, 2025", age: "17m", weight: "11.8 kg", height: "80 cm", percentile: "82nd" },
                { date: "Nov 16, 2025", age: "16m", weight: "11.2 kg", height: "78 cm", percentile: "78th" },
              ].map((record, index) => (
                <tr key={index} className="border-b border-gray-100/50 hover:bg-white/30">
                  <td className="py-3 px-4 text-sm text-[#212121]">{record.date}</td>
                  <td className="py-3 px-4 text-sm text-[#646262]">{record.age}</td>
                  <td className="py-3 px-4 text-sm text-[#212121] font-medium">{record.weight}</td>
                  <td className="py-3 px-4 text-sm text-[#212121] font-medium">{record.height}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-[#6183FC]/10 text-[#6183FC]">
                      {record.percentile}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </WoowLayout>
  );
}

export default GrowthPage;

"use client";

import React from "react";
import {
  WoowLayout,
  WoowSidebar,
  WoowTabs,
  GlassCard,
  GlassCardTitle,
  Timeline,
  TimelineFilters,
  QuickAction,
  QuickActionGrid,
  DateDisplay,
  ProfileBadge,
  BabyProfileCard,
} from "@/components/woowtech";
import {
  Moon,
  Baby,
  Milk,
  Droplets,
  Heart,
  Pill,
  Thermometer,
  Ruler,
  Apple,
  Bath,
  Syringe,
  Wind,
} from "lucide-react";

const tabs = [
  { label: "Activity", value: "activity" },
  { label: "Records", value: "records" },
  { label: "Growth", value: "growth" },
  { label: "Analytics", value: "analytics" },
];

const filters = [
  { label: "All", value: "all" },
  { label: "Sleep", value: "sleep" },
  { label: "Eat", value: "eat" },
  { label: "Diaper", value: "diaper" },
  { label: "Activity", value: "activity" },
  { label: "Health", value: "health" },
  { label: "Custom", value: "custom" },
];

const sampleActivities = [
  { id: "1", time: "17:37", date: "Jan 15", title: "睡覺", icon: <Moon className="w-5 h-5" />, iconColor: "cyan" as const },
  { id: "2", time: "08:33", date: "Jan 16", title: "睡覺", icon: <Moon className="w-5 h-5" />, iconColor: "cyan" as const },
  { id: "3", time: "08:42", date: "Jan 16", title: "母乳", subtitle: "123ml", icon: <Milk className="w-5 h-5" />, iconColor: "yellow" as const },
  { id: "4", time: "10:58", date: "Jan 16", title: "母乳", subtitle: "100ml", icon: <Milk className="w-5 h-5" />, iconColor: "yellow" as const },
  { id: "5", time: "12:18", date: "Jan 16", title: "母乳", icon: <Milk className="w-5 h-5" />, iconColor: "yellow" as const },
];

const quickActions = [
  { icon: <Milk className="w-5 h-5" />, label: "母乳", color: "yellow" as const },
  { icon: <Baby className="w-5 h-5" />, label: "配方奶", color: "orange" as const },
  { icon: <Apple className="w-5 h-5" />, label: "副食品", color: "green" as const },
  { icon: <Moon className="w-5 h-5" />, label: "睡覺", color: "cyan" as const },
  { icon: <Droplets className="w-5 h-5" />, label: "尿尿", color: "blue" as const },
  { icon: <Bath className="w-5 h-5" />, label: "便便", color: "orange" as const },
  { icon: <Heart className="w-5 h-5" />, label: "餵藥", color: "red" as const },
  { icon: <Thermometer className="w-5 h-5" />, label: "體溫", color: "purple" as const },
  { icon: <Syringe className="w-5 h-5" />, label: "疫苗", color: "green" as const },
  { icon: <Ruler className="w-5 h-5" />, label: "身高", color: "blue" as const },
  { icon: <Wind className="w-5 h-5" />, label: "打嗝", color: "cyan" as const },
  { icon: <Pill className="w-5 h-5" />, label: "吐奶", color: "orange" as const },
];

interface ActivityPageProps {
  babyName?: string;
  babyAge?: string;
  onNavigate?: (path: string) => void;
}

export function ActivityPage({
  babyName = "11233",
  babyAge = "0Y 1M",
  onNavigate,
}: ActivityPageProps) {
  const [activeNav, setActiveNav] = React.useState("/activity");
  const [activeTab, setActiveTab] = React.useState("activity");
  const [activeFilter, setActiveFilter] = React.useState("all");

  const handleNavigate = (path: string) => {
    setActiveNav(path);
    onNavigate?.(path);
  };

  const today = new Date();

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
      {/* Top Navigation Tabs */}
      <div className="flex items-center justify-between mb-6">
        <WoowTabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        <ProfileBadge
          name={babyName}
          subtitle="Switch Baby"
          onClick={() => {}}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Baby Info & Activity Log */}
        <div className="lg:col-span-2 space-y-6">
          {/* Baby Profile */}
          <BabyProfileCard
            name={babyName}
            age={babyAge}
            subtitle="Today's Overview"
          />

          {/* Activity Log Card */}
          <GlassCard padding="lg">
            <GlassCardTitle size="lg" className="mb-4">Activity Log</GlassCardTitle>

            {/* Filters */}
            <TimelineFilters
              filters={filters}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              className="mb-4"
            />

            {/* Timeline */}
            <Timeline
              items={sampleActivities}
              onItemClick={(item) => console.log("Clicked:", item)}
            />
          </GlassCard>
        </div>

        {/* Right Column - Date & Quick Actions */}
        <div className="space-y-6">
          {/* Date Display */}
          <DateDisplay
            day={today.getDate()}
            month={today.toLocaleString("en-US", { month: "long" }).toUpperCase()}
            year={today.getFullYear()}
          />

          {/* Quick Actions */}
          <GlassCard padding="lg">
            <GlassCardTitle size="lg" className="mb-4">Quick Actions</GlassCardTitle>
            <QuickActionGrid columns={3}>
              {quickActions.map((action, index) => (
                <QuickAction
                  key={index}
                  icon={action.icon}
                  label={action.label}
                  color={action.color}
                  size="md"
                  onClick={() => console.log("Quick action:", action.label)}
                />
              ))}
            </QuickActionGrid>
          </GlassCard>
        </div>
      </div>
    </WoowLayout>
  );
}

export default ActivityPage;

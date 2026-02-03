"use client";

import React from "react";
import {
  WoowLayout,
  WoowSidebar,
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardDescription,
  GlassCardIcon,
  WoowGrid,
} from "@/components/woowtech";
import {
  Activity,
  BarChart3,
  TrendingUp,
  FileText,
  Settings,
  Baby,
} from "lucide-react";

interface FeatureCardProps {
  icon: React.ReactNode;
  iconColor: "blue" | "green" | "orange" | "purple" | "cyan";
  title: string;
  description: string;
  onClick?: () => void;
}

function FeatureCard({ icon, iconColor, title, description, onClick }: FeatureCardProps) {
  return (
    <GlassCard
      interactive
      onClick={onClick}
      className="min-h-[140px] flex flex-col"
    >
      <GlassCardHeader>
        <GlassCardIcon color={iconColor} size="lg">
          {icon}
        </GlassCardIcon>
      </GlassCardHeader>
      <GlassCardTitle size="lg" className="mt-2">{title}</GlassCardTitle>
      <GlassCardDescription className="mt-1">{description}</GlassCardDescription>
    </GlassCard>
  );
}

interface DashboardPageProps {
  userName?: string;
  onNavigate?: (path: string) => void;
}

export function DashboardPage({ userName = "User", onNavigate }: DashboardPageProps) {
  const [activeNav, setActiveNav] = React.useState("/dashboard");

  const handleNavigate = (path: string) => {
    setActiveNav(path);
    onNavigate?.(path);
  };

  return (
    <WoowLayout
      backgroundImage="/images/living-room-bg.jpg"
      sidebar={
        <WoowSidebar
          activeItem={activeNav}
          onNavigate={handleNavigate}
          userName={userName}
          notificationCount={2}
        />
      }
    >
      <div className="max-w-5xl mx-auto">
        {/* Welcome Card */}
        <GlassCard variant="solid" padding="lg" className="mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 flex items-center justify-center text-3xl shrink-0">
              👶
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#212121]">
                Welcome Back, {userName}!
              </h1>
              <p className="text-[#646262] mt-1">
                Track your baby&apos;s growth, activities, and milestones all in one place.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Feature Cards Grid */}
        <WoowGrid columns={3} gap="md">
          <FeatureCard
            icon={<Activity className="w-6 h-6" />}
            iconColor="blue"
            title="Activity Log"
            description="Track feedings, sleep, diapers, and daily activities in real-time."
            onClick={() => handleNavigate("/activity")}
          />
          <FeatureCard
            icon={<BarChart3 className="w-6 h-6" />}
            iconColor="cyan"
            title="Analytics"
            description="View insights and trends in your baby's daily patterns."
            onClick={() => handleNavigate("/analytics")}
          />
          <FeatureCard
            icon={<TrendingUp className="w-6 h-6" />}
            iconColor="green"
            title="Growth Tracker"
            description="Monitor height and weight against WHO growth standards."
            onClick={() => handleNavigate("/growth")}
          />
          <FeatureCard
            icon={<FileText className="w-6 h-6" />}
            iconColor="purple"
            title="Records"
            description="Access detailed logs and historical activity data."
            onClick={() => handleNavigate("/records")}
          />
          <FeatureCard
            icon={<Settings className="w-6 h-6" />}
            iconColor="orange"
            title="Settings"
            description="Manage your profile and baby information."
            onClick={() => handleNavigate("/settings")}
          />
        </WoowGrid>
      </div>
    </WoowLayout>
  );
}

export default DashboardPage;

"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface WoowLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  backgroundImage?: string;
  className?: string;
}

export function WoowLayout({
  children,
  sidebar,
  header,
  backgroundImage,
  className,
}: WoowLayoutProps) {
  return (
    <div className="min-h-screen bg-[#EFF1F5] relative">
      {/* Background Image (optional) */}
      {backgroundImage && (
        <div
          className="fixed inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          <div className="absolute inset-0 bg-[#EFF1F5]/70 backdrop-blur-sm" />
        </div>
      )}

      {/* Sidebar */}
      {sidebar}

      {/* Main Content Area */}
      <div className={cn("relative", sidebar ? "ml-16" : "")}>
        {/* Header */}
        {header}

        {/* Page Content */}
        <main className={cn("p-6", className)}>
          {children}
        </main>
      </div>
    </div>
  );
}

// Page Header Component
interface WoowPageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  tabs?: React.ReactNode;
  className?: string;
  variant?: "default" | "green" | "transparent";
}

export function WoowPageHeader({
  title,
  subtitle,
  actions,
  tabs,
  className,
  variant = "default",
}: WoowPageHeaderProps) {
  const variantClasses = {
    default: "bg-white/70 backdrop-blur-md border-b border-transparent",
    green: "bg-gradient-to-r from-[#4CAF50] to-[#66BB6A] text-white",
    transparent: "bg-transparent",
  };

  return (
    <header className={cn("px-6 py-4", variantClasses[variant], className)}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className={cn(
            "text-2xl font-bold",
            variant === "green" ? "text-white" : "text-[#212121]"
          )}>
            {title}
          </h1>
          {subtitle && (
            <p className={cn(
              "text-sm mt-1",
              variant === "green" ? "text-white/80" : "text-[#646262]"
            )}>
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
      {tabs && <div className="mt-4">{tabs}</div>}
    </header>
  );
}

// Section Component for organizing content
interface WoowSectionProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function WoowSection({
  title,
  description,
  actions,
  children,
  className,
}: WoowSectionProps) {
  return (
    <section className={cn("mb-8", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between mb-4">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-[#212121]">{title}</h2>
            )}
            {description && (
              <p className="text-sm text-[#646262] mt-0.5">{description}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

// Grid Layout for Cards with Staggered Animation
interface WoowGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: "sm" | "md" | "lg";
  animate?: boolean;
  className?: string;
}

export function WoowGrid({
  children,
  columns = 3,
  gap = "md",
  animate = false,
  className,
}: WoowGridProps) {
  const columnClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
    6: "grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
  };

  const gapClasses = {
    sm: "gap-3",
    md: "gap-4",
    lg: "gap-6",
  };

  // Add staggered animation to children
  const animatedChildren = animate
    ? React.Children.map(children, (child, index) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<{ className?: string; style?: React.CSSProperties }>, {
            className: cn(
              (child.props as { className?: string }).className,
              "woow-animate-ready woow-animate-slide-up"
            ),
            style: {
              ...(child.props as { style?: React.CSSProperties }).style,
              animationDelay: `${index * 80}ms`,
            },
          });
        }
        return child;
      })
    : children;

  return (
    <div className={cn("grid", columnClasses[columns], gapClasses[gap], className)}>
      {animatedChildren}
    </div>
  );
}

// Animated Container for staggered reveals
interface AnimatedContainerProps {
  children: React.ReactNode;
  animation?: "fade-in" | "slide-up" | "slide-down" | "scale-in" | "blur-in";
  stagger?: number;
  className?: string;
}

export function AnimatedContainer({
  children,
  animation = "slide-up",
  stagger = 80,
  className,
}: AnimatedContainerProps) {
  const animationClass = {
    "fade-in": "woow-animate-fade-in",
    "slide-up": "woow-animate-slide-up",
    "slide-down": "woow-animate-slide-down",
    "scale-in": "woow-animate-scale-in",
    "blur-in": "woow-animate-blur-in",
  };

  const animatedChildren = React.Children.map(children, (child, index) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child as React.ReactElement<{ className?: string; style?: React.CSSProperties }>, {
        className: cn(
          (child.props as { className?: string }).className,
          "woow-animate-ready",
          animationClass[animation]
        ),
        style: {
          ...(child.props as { style?: React.CSSProperties }).style,
          animationDelay: `${index * stagger}ms`,
        },
      });
    }
    return child;
  });

  return <div className={className}>{animatedChildren}</div>;
}

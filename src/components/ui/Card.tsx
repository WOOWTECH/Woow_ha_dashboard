"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
  active?: boolean;
  unavailable?: boolean;
}

export function Card({
  children,
  interactive = false,
  active = false,
  unavailable = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-bg-card p-4 transition-all duration-200",
        interactive && !unavailable && [
          "cursor-pointer",
          "hover:shadow-lg hover:shadow-black/5 hover:scale-[1.02]",
          "active:scale-[0.98]",
        ],
        active && !unavailable && [
          "border-accent/50",
          "shadow-md shadow-accent/10",
          "bg-accent/5",
        ],
        unavailable && [
          "opacity-60",
          "cursor-not-allowed",
        ],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CardHeader({ children, className, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn("flex items-center justify-between gap-2 mb-2", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
}

export function CardTitle({ children, className, ...props }: CardTitleProps) {
  return (
    <h3
      className={cn("font-medium text-text-primary truncate", className)}
      {...props}
    >
      {children}
    </h3>
  );
}

interface CardSubtitleProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

export function CardSubtitle({ children, className, ...props }: CardSubtitleProps) {
  return (
    <p
      className={cn("text-sm text-text-secondary truncate", className)}
      {...props}
    >
      {children}
    </p>
  );
}

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CardContent({ children, className, ...props }: CardContentProps) {
  return (
    <div className={cn("mt-3", className)} {...props}>
      {children}
    </div>
  );
}

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CardFooter({ children, className, ...props }: CardFooterProps) {
  return (
    <div
      className={cn(
        "mt-3 flex items-center gap-2 text-sm text-text-secondary",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

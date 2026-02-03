import React from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    blur?: number;
    opacity?: number;
    className?: string;
    variant?: 'default' | 'light' | 'dark';
}

export function GlassCard({
    children,
    blur = 20,
    opacity = 70,
    className,
    variant = 'default',
    ...props
}: GlassCardProps) {
    return (
        <div
            className={cn(
                // Glass morphism with transparent borders
                "relative overflow-hidden rounded-[20px] transition-all duration-300",
                "border border-transparent", // No visible border
                "shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]",
                variant === 'default' && "bg-white/70 dark:bg-slate-900/60",
                variant === 'light' && "bg-white/50 dark:bg-slate-900/40",
                variant === 'dark' && "bg-black/30 dark:bg-black/50",
                className
            )}
            style={{
                backdropFilter: `blur(${blur}px)`,
                WebkitBackdropFilter: `blur(${blur}px)`,
            }}
            {...props}
        >
            {children}
        </div>
    );
}

import React from 'react';
import { GlassCard } from './GlassCard';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface SmartCardProps extends React.ComponentProps<typeof GlassCard> {
    active?: boolean;
}

export function SmartCard({ children, className, active, ...props }: SmartCardProps) {
    return (
        <motion.div
            whileHover={{ y: -5, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="h-full"
        >
            <GlassCard
                className={cn(
                    "h-full p-6 transition-all duration-300",
                    "border border-transparent shadow-xl", // Enhanced border/shadow
                    active && "ring-2 ring-[#6183FC] ring-offset-2 ring-offset-[#EFF1F5]",
                    className
                )}
                blur={30} // Higher blur for premium feel
                opacity={80} // Higher opacity for contrast
                {...props}
            >
                {children}
            </GlassCard>
        </motion.div>
    );
}

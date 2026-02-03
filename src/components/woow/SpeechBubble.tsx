import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface SpeechBubbleProps {
    children: React.ReactNode;
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    className?: string;
    delay?: number;
}

export function SpeechBubble({ children, position = 'top-right', className, delay = 0 }: SpeechBubbleProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay, type: "spring" }}
            className={cn(
                "absolute z-50 bg-[#F59E0B] text-[#212121] px-4 py-3 rounded-2xl shadow-lg",
                "font-medium text-sm leading-snug max-w-[200px]",
                position === 'top-right' && "rounded-bl-none",
                position === 'top-left' && "rounded-br-none",
                position === 'bottom-right' && "rounded-tl-none",
                position === 'bottom-left' && "rounded-tr-none",
                className
            )}
        >
            {children}
            {/* Triangle Tail */}
            <div className={cn(
                "absolute w-0 h-0 border-solid",
                position === 'top-right' && "border-t-[10px] border-r-[10px] border-t-transparent border-r-[#F59E0B] -bottom-2.5 left-0 -scale-x-100",
                // Simple tail implementation for top-right default, can extend if needed
            )} />
        </motion.div>
    );
}

'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface FloatingElementProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    delay?: number;
    duration?: number;
    yOffset?: number;
    className?: string;
}

export function FloatingElement({
    children,
    delay = 0,
    duration = 6,
    yOffset = 20,
    className,
    ...props
}: FloatingElementProps) {
    return (
        <motion.div
            animate={{
                y: [0, -yOffset, 0],
                rotate: [0, 1, 0, -1, 0],
            }}
            transition={{
                duration: duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: delay,
            }}
            className={cn("will-change-transform shadow-xl rounded-[20px]", className)} // C-9: Mandatory Shadow
            {...props}
        >
            {children}
        </motion.div>
    );
}

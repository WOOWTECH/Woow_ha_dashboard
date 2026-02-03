import React from 'react';

export function CrayonArrow({ className, color = "#6183FC" }: { className?: string, color?: string }) {
    return (
        <svg
            viewBox="0 0 200 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path
                d="M20 50 C 50 20, 100 20, 160 50 M 140 30 L 165 52 L 135 70"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: 'url(#crayon-texture)' }}
            />
            <defs>
                <filter id="crayon-texture">
                    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
                </filter>
            </defs>
        </svg>
    );
}

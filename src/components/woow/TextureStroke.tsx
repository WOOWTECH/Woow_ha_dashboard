import React from 'react';

export function TextureStroke({ className, color = "#6183FC" }: { className?: string, color?: string }) {
    return (
        <svg
            viewBox="0 0 300 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path
                d="M10 50 Q 80 10 150 50 T 290 50"
                stroke={color}
                strokeWidth="20"
                strokeOpacity="0.2"
                strokeLinecap="round"
                style={{ filter: 'url(#crayon-blur)' }}
            />
            <path
                d="M10 50 Q 80 10 150 50 T 290 50"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
                style={{ filter: 'url(#crayon-texture)' }}
            />
            <defs>
                <filter id="crayon-texture">
                    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" />
                </filter>
                <filter id="crayon-blur">
                    <feGaussianBlur stdDeviation="5" />
                </filter>
            </defs>
        </svg>
    );
}

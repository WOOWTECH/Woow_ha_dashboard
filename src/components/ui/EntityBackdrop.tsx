'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * EntityBackdrop - Atmospheric background wrapper for glass floating cards
 *
 * Creates an immersive layered background with:
 * - Animated gradient orbs for depth perception
 * - Subtle grid texture for visual interest
 * - Geometric accent shapes
 * - Enhanced card shadows when used as container
 *
 * Usage:
 * ```tsx
 * <EntityBackdrop>
 *   <WoowLightEntityControls entity={entity} />
 * </EntityBackdrop>
 * ```
 *
 * Or with minimal variant for smaller containers:
 * ```tsx
 * <EntityBackdrop variant="minimal">
 *   <WoowSwitchEntityControls entity={entity} />
 * </EntityBackdrop>
 * ```
 */

export type EntityTheme = 'default' | 'light' | 'climate' | 'media' | 'fan' | 'cover' | 'switch';

export interface EntityBackdropProps {
  children: React.ReactNode;
  className?: string;
  /**
   * Variant style:
   * - 'full': Complete immersive experience with all decorative elements
   * - 'minimal': Lighter version with just gradient background
   */
  variant?: 'full' | 'minimal';
  /**
   * Entity-type specific color theme for ambient orbs:
   * - 'default': Blue/purple neutral palette
   * - 'light': Warm amber glow
   * - 'climate': Thermal red/blue spectrum
   * - 'media': Vibrant green/purple
   * - 'fan': Cool cyan
   * - 'cover': Deep indigo
   * - 'switch': Fresh green
   */
  theme?: EntityTheme;
  /** Whether to show the grid texture overlay */
  showGrid?: boolean;
  /** Whether to show the geometric accent circle */
  showGeoAccent?: boolean;
}

const themeClassMap: Record<EntityTheme, string> = {
  default: '',
  light: 'light-theme',
  climate: 'climate-theme',
  media: 'media-theme',
  fan: 'fan-theme',
  cover: 'cover-theme',
  switch: 'switch-theme',
};

export function EntityBackdrop({
  children,
  className,
  variant = 'full',
  theme = 'default',
  showGrid = true,
  showGeoAccent = false,
}: EntityBackdropProps) {
  const themeClass = themeClassMap[theme];

  if (variant === 'minimal') {
    return (
      <div className={cn('woow-entity-backdrop-minimal', themeClass, className)}>
        {children}
      </div>
    );
  }

  return (
    <div className={cn('woow-entity-backdrop', themeClass, className)}>
      {/* Third orb for added complexity */}
      <div className="woow-orb-accent" aria-hidden="true" />

      {/* Subtle grid pattern texture */}
      {showGrid && (
        <div className="woow-grid-texture" aria-hidden="true" />
      )}

      {/* Geometric accent circle */}
      {showGeoAccent && (
        <div className="woow-geo-accent" aria-hidden="true" />
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

export default EntityBackdrop;

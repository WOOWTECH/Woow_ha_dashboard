'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import type { HassEntity } from '@/types/ha';
import { WoowLightBrightnessControl } from './WoowLightBrightnessControl';
import { WoowColorTempPicker } from './WoowColorTempPicker';
import { WoowColorRgbPicker } from './WoowColorRgbPicker';
import {
  WoowIconButtonGroup,
  WoowIconButton,
  WoowIconButtonSeparator,
} from './WoowIconButtonGroup';
import { FavoriteColors, type FavoriteColor } from './FavoriteColors';
import { useLightControl, LightColorMode } from '../hooks/useLightControl';

/**
 * WoowLightControlDialog - HA Core compatible light control panel
 *
 * This component replicates the exact DOM structure and interaction logic
 * of HA Core's more-info-light dialog while applying Woowtech design system.
 *
 * HA Core Structure (preserved):
 * 1. State header with brightness percentage
 * 2. Main control area (brightness/color/color_temp based on selection)
 * 3. Icon button group for control mode selection
 * 4. Favorite colors (if available)
 * 5. Effect selector (if supported)
 * 6. Attributes display (optional)
 *
 * Key HA Core behaviors:
 * - _mainControl state toggles between brightness/color/color_temp
 * - Feature detection via supported_color_modes and supported_features
 * - Consistent service call patterns
 */

type MainControl = 'brightness' | 'color_temp' | 'color';

export interface WoowLightControlDialogProps {
  /** The light entity to control */
  entity: HassEntity;
  /** Service call function from HA context */
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
  /** Preset favorite colors */
  favoriteColors?: FavoriteColor[];
  /** Enable edit mode for favorites */
  editMode?: boolean;
  /** Close dialog handler */
  onClose?: () => void;
  /** Additional CSS classes */
  className?: string;
}

// SVG Icons - matching HA Core MDI icons
const PowerIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,3H11V13H13V3M17.83,5.17L16.41,6.59C18.05,7.91 19,9.9 19,12A7,7 0 0,1 12,19C8.14,19 5,15.88 5,12C5,9.91 5.95,7.91 7.58,6.58L6.17,5.17C4.23,6.82 3,9.26 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12C21,9.26 19.77,6.82 17.83,5.17Z" />
  </svg>
);

const BrightnessIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18M20,15.31L23.31,12L20,8.69V4H15.31L12,0.69L8.69,4H4V8.69L0.69,12L4,15.31V20H8.69L12,23.31L15.31,20H20V15.31Z" />
  </svg>
);

const WhiteIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.5,12A1.5,1.5 0 0,1 16,10.5A1.5,1.5 0 0,1 17.5,9A1.5,1.5 0 0,1 19,10.5A1.5,1.5 0 0,1 17.5,12M14.5,8A1.5,1.5 0 0,1 13,6.5A1.5,1.5 0 0,1 14.5,5A1.5,1.5 0 0,1 16,6.5A1.5,1.5 0 0,1 14.5,8M9.5,8A1.5,1.5 0 0,1 8,6.5A1.5,1.5 0 0,1 9.5,5A1.5,1.5 0 0,1 11,6.5A1.5,1.5 0 0,1 9.5,8M6.5,12A1.5,1.5 0 0,1 5,10.5A1.5,1.5 0 0,1 6.5,9A1.5,1.5 0 0,1 8,10.5A1.5,1.5 0 0,1 6.5,12M12,3A9,9 0 0,0 3,12A9,9 0 0,0 12,21A1.5,1.5 0 0,0 13.5,19.5C13.5,19.11 13.35,18.76 13.11,18.5C12.88,18.23 12.73,17.88 12.73,17.5A1.5,1.5 0 0,1 14.23,16H16A5,5 0 0,0 21,11C21,6.58 16.97,3 12,3Z" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
  </svg>
);

// Color wheel indicator for RGB mode button
const ColorWheelIndicator = () => (
  <span
    className="w-[30px] h-[30px] rounded-xl"
    style={{
      background: `conic-gradient(
        from 90deg,
        hsl(0, 100%, 50%),
        hsl(60, 100%, 50%),
        hsl(120, 100%, 50%),
        hsl(180, 100%, 50%),
        hsl(240, 100%, 50%),
        hsl(300, 100%, 50%),
        hsl(360, 100%, 50%)
      )`,
    }}
  />
);

// Temperature gradient indicator for color temp mode button
const TempIndicator = () => (
  <span
    className="w-[30px] h-[30px] rounded-xl"
    style={{
      background: 'linear-gradient(0deg, rgb(166, 209, 255) 0%, white 50%, rgb(255, 160, 0) 100%)',
    }}
  />
);

export function WoowLightControlDialog({
  entity,
  callService,
  favoriteColors = [],
  editMode = false,
  onClose,
  className,
}: WoowLightControlDialogProps) {
  // HA Core _mainControl state - determines which control is shown
  const [mainControl, setMainControl] = useState<MainControl>('brightness');

  // Use the light control hook for HA Core compatible actions
  const light = useLightControl({ entity, callService });

  // Computed values
  const friendlyName = entity.attributes?.friendly_name ?? entity.entity_id;

  const stateDisplay = useMemo(() => {
    if (!light.isOn) return 'Off';
    if (light.brightness !== undefined) {
      return `${Math.round((light.brightness / 255) * 100)}%`;
    }
    return 'On';
  }, [light.isOn, light.brightness]);

  // Event handlers - match HA Core patterns exactly
  const handleToggle = useCallback(() => {
    light.toggle();
  }, [light]);

  const handleBrightnessChange = useCallback(
    (brightness: number) => {
      light.setBrightness(brightness);
    },
    [light]
  );

  const handleColorTempChange = useCallback(
    (colorTemp: number) => {
      light.setColorTemp(colorTemp);
    },
    [light]
  );

  const handleColorChange = useCallback(
    (rgb: [number, number, number], hs: [number, number]) => {
      // HA Core prefers RGB for service calls
      light.setRgbColor(rgb);
    },
    [light]
  );

  const handleSetWhite = useCallback(() => {
    light.setWhite();
  }, [light]);

  const handleFavoriteColorSelect = useCallback(
    (color: FavoriteColor) => {
      if (color.rgb) {
        light.setRgbColor(color.rgb);
      } else if (color.hs) {
        light.setHsColor(color.hs);
      } else if (color.colorTemp) {
        light.setColorTemp(color.colorTemp);
      }
    },
    [light]
  );

  const handleEffectChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      light.setEffect(e.target.value);
    },
    [light]
  );

  // HA Core pattern: _setMainControl
  const setMainControlTo = useCallback((control: MainControl) => {
    setMainControl(control);
  }, []);

  // Show color controls if any advanced features supported
  const showColorControls =
    light.supportsColorTemp || light.supportsColor || light.supportsBrightness;

  return (
    <div
      className={cn(
        // Woowtech glass card styling
        'flex flex-col gap-6 p-6',
        'woow-glass-solid',
        'max-w-md mx-auto',
        // Entrance animation
        'woow-animate-scale-in',
        className
      )}
    >
      {/* ============================================
          SECTION 1: State Header (ha-more-info-state-header)
          ============================================ */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          {/* Entity name */}
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)] woow-display">
            {friendlyName}
          </h2>
          {/* State display - matches HA Core stateDisplay */}
          <p className="text-sm text-[var(--color-text-secondary)] woow-body">
            {stateDisplay}
          </p>
        </div>

        {/* Close button (if dialog mode) */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'p-2 rounded-full',
              'text-[var(--color-text-secondary)]',
              'hover:bg-white/60 transition-colors',
              'woow-press-effect'
            )}
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      {/* ============================================
          SECTION 2: Controls Container (div.controls)
          ============================================ */}
      <div className="flex flex-col items-center gap-6">
        {/* 2a: Simple toggle for lights without brightness */}
        {!light.supportsBrightness && (
          <button
            type="button"
            disabled={light.isUnavailable}
            onClick={handleToggle}
            className={cn(
              'w-24 h-24 rounded-full',
              'flex items-center justify-center',
              'transition-all duration-300',
              'woow-press-effect',
              // On state - Woowtech yellow glow
              light.isOn
                ? 'bg-[var(--color-woow-yellow)] text-white shadow-[0_0_30px_rgba(245,158,11,0.4)]'
                : 'bg-white/70 text-[var(--color-text-secondary)]',
              light.isUnavailable && 'opacity-50 cursor-not-allowed grayscale'
            )}
          >
            <PowerIcon />
          </button>
        )}

        {/* 2b: Main control area - conditional based on _mainControl */}
        {showColorControls && (
          <>
            {/* Brightness slider - ha-state-control-light-brightness */}
            {light.supportsBrightness && mainControl === 'brightness' && (
              <div className="w-full woow-animate-fade-in">
                <WoowLightBrightnessControl
                  brightness={light.brightness}
                  disabled={light.isUnavailable}
                  onBrightnessChange={handleBrightnessChange}
                  className="w-full"
                />
              </div>
            )}

            {/* Color wheel - light-color-rgb-picker */}
            {light.supportsColor && mainControl === 'color' && (
              <div className="woow-animate-fade-in">
                <WoowColorRgbPicker
                  rgbColor={light.rgbColor}
                  hsColor={light.hsColor}
                  disabled={light.isUnavailable}
                  onColorChange={handleColorChange}
                />
              </div>
            )}

            {/* Color temperature - light-color-temp-picker */}
            {light.supportsColorTemp && mainControl === 'color_temp' && (
              <div className="w-full woow-animate-fade-in">
                <WoowColorTempPicker
                  colorTemp={light.colorTemp}
                  minMireds={light.minMireds}
                  maxMireds={light.maxMireds}
                  disabled={light.isUnavailable}
                  onColorTempChange={handleColorTempChange}
                  className="w-full"
                />
              </div>
            )}

            {/* 2c: Icon button group - ha-icon-button-group */}
            <WoowIconButtonGroup disabled={light.isUnavailable}>
              {/* Power toggle (always shown if brightness supported) */}
              {light.supportsBrightness && (
                <WoowIconButton
                  icon={<PowerIcon />}
                  label="Toggle power"
                  onClick={handleToggle}
                />
              )}

              {/* Mode selector buttons (shown if multiple modes available) */}
              {(light.supportsColor || light.supportsColorTemp) && (
                <>
                  <WoowIconButtonSeparator />

                  {/* Brightness mode button */}
                  <WoowIconButton
                    icon={<BrightnessIcon />}
                    label="Brightness"
                    selected={mainControl === 'brightness'}
                    onClick={() => setMainControlTo('brightness')}
                  />
                </>
              )}

              {/* Color mode button */}
              {light.supportsColor && (
                <WoowIconButton
                  icon={<ColorWheelIndicator />}
                  label="Color"
                  selected={mainControl === 'color'}
                  borderOnly
                  onClick={() => setMainControlTo('color')}
                />
              )}

              {/* Color temp mode button */}
              {light.supportsColorTemp && (
                <WoowIconButton
                  icon={<TempIndicator />}
                  label="Color Temperature"
                  selected={mainControl === 'color_temp'}
                  borderOnly
                  onClick={() => setMainControlTo('color_temp')}
                />
              )}

              {/* White mode button (for RGBW/RGBWW lights) */}
              {light.supportsWhite && (
                <>
                  <WoowIconButtonSeparator />
                  <WoowIconButton
                    icon={<WhiteIcon />}
                    label="Set White"
                    onClick={handleSetWhite}
                  />
                </>
              )}
            </WoowIconButtonGroup>

            {/* 2d: Favorite colors - ha-more-info-light-favorite-colors */}
            {(favoriteColors.length > 0 || editMode) && (
              <FavoriteColors
                colors={favoriteColors}
                disabled={light.isUnavailable}
                editMode={editMode}
                onColorSelect={handleFavoriteColorSelect}
                className="w-full woow-animate-fade-in woow-delay-1"
              />
            )}
          </>
        )}
      </div>

      {/* ============================================
          SECTION 3: Effect Selector (ha-control-select-menu)
          ============================================ */}
      {light.supportsEffects && light.effectList && light.effectList.length > 0 && (
        <div className="space-y-2 woow-animate-fade-in woow-delay-2">
          <label
            htmlFor="effect-select"
            className="text-sm font-medium text-[var(--color-text-secondary)] woow-body"
          >
            Effect
          </label>
          <select
            id="effect-select"
            value={light.effect ?? ''}
            disabled={light.isUnavailable}
            onChange={handleEffectChange}
            className={cn(
              // Woowtech glass input styling
              'w-full px-4 py-3 rounded-[20px]',
              'bg-white/70 backdrop-blur-sm',
              'border border-transparent',
              'text-[var(--color-text-primary)]',
              'font-body',
              'focus:outline-none focus:ring-[3px] focus:ring-[rgba(97,131,252,0.4)]',
              'transition-shadow duration-200',
              light.isUnavailable && 'opacity-50 cursor-not-allowed grayscale'
            )}
          >
            {light.effectList.map((effect) => (
              <option key={effect} value={effect}>
                {effect}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ============================================
          SECTION 4: Attributes (ha-attributes) - Optional
          Could be added here for advanced users
          ============================================ */}
    </div>
  );
}

export default WoowLightControlDialog;

'use client';

import React, { useState, useCallback } from 'react';
import { useHomeAssistant } from '@/hooks/useHomeAssistant';
import type { HassEntity } from 'home-assistant-js-websocket';
import { cn } from '@/lib/utils';
import { useLightControl, LightColorMode } from '../hooks/useLightControl';
import { WoowLightBrightnessControl } from '../components/WoowLightBrightnessControl';
import { WoowColorTempPicker } from '../components/WoowColorTempPicker';
import { WoowColorRgbPicker } from '../components/WoowColorRgbPicker';
import {
  WoowIconButtonGroup,
  WoowIconButton,
  WoowIconButtonSeparator,
} from '../components/WoowIconButtonGroup';

/**
 * WoowLightEntityControls - HA Core compatible light controls for EntityMoreInfo
 *
 * This component is the integration layer that connects the new Woowtech
 * light control components with the existing entity system.
 *
 * Structure matches HA Core more-info-light:
 * 1. State header (name + brightness %)
 * 2. Power toggle button
 * 3. Main control (brightness/color/color_temp)
 * 4. Mode selector buttons
 */

type MainControl = 'brightness' | 'color_temp' | 'color';

// SVG Icons
const PowerIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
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

// Color wheel indicator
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

// Temperature gradient indicator
const TempIndicator = () => (
  <span
    className="w-[30px] h-[30px] rounded-xl"
    style={{
      background: 'linear-gradient(0deg, rgb(166, 209, 255) 0%, white 50%, rgb(255, 160, 0) 100%)',
    }}
  />
);

export interface WoowLightEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowLightEntityControls({
  entity,
  className,
}: WoowLightEntityControlsProps) {
  const { callService } = useHomeAssistant();
  const [mainControl, setMainControl] = useState<MainControl>('brightness');

  // Use the HA Core compatible hook
  const light = useLightControl({ entity, callService });

  // Computed display values
  const friendlyName = entity.attributes?.friendly_name ?? entity.entity_id;
  const brightnessPercent = light.brightness !== undefined
    ? Math.round((light.brightness / 255) * 100)
    : 0;
  const stateDisplay = light.isOn
    ? light.brightness !== undefined
      ? `${brightnessPercent}%`
      : 'On'
    : 'Off';

  // Handlers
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
    (rgb: [number, number, number]) => {
      light.setRgbColor(rgb);
    },
    [light]
  );

  const showColorControls =
    light.supportsColorTemp || light.supportsColor || light.supportsBrightness;

  // Calculate dynamic glow based on brightness
  const glowIntensity = light.isOn ? Math.max(0.3, brightnessPercent / 100) : 0;
  const glowColor = light.rgbColor
    ? `rgba(${light.rgbColor[0]}, ${light.rgbColor[1]}, ${light.rgbColor[2]}, ${glowIntensity * 0.5})`
    : `rgba(245, 158, 11, ${glowIntensity * 0.5})`;

  return (
    <div className={cn('woow-entity-controls woow-entity-light flex flex-col gap-6', className)}>
      {/* Section 1: State Header + Power Toggle */}
      <div className="flex items-center justify-between woow-animate-slide-up">
        <div className="flex flex-col gap-1.5">
          <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
            {friendlyName}
          </span>
          <div className={cn(
            'woow-light-state',
            light.isOn && 'on'
          )}>
            <span className={cn(
              'w-2 h-2 rounded-full transition-all duration-300',
              light.isOn
                ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]'
                : 'bg-gray-300'
            )} />
            {stateDisplay}
          </div>
        </div>

        {/* Power toggle button with dynamic glow */}
        <button
          type="button"
          onClick={() => light.toggle()}
          disabled={light.isUnavailable}
          aria-label={`Toggle ${friendlyName} ${light.isOn ? 'off' : 'on'}`}
          aria-pressed={light.isOn}
          className={cn(
            'woow-power-btn',
            light.isOn ? 'on' : 'off',
            light.isUnavailable && 'opacity-50 cursor-not-allowed grayscale'
          )}
          style={light.isOn ? {
            background: light.rgbColor
              ? `linear-gradient(135deg, rgba(${light.rgbColor[0]}, ${light.rgbColor[1]}, ${light.rgbColor[2]}, 0.8) 0%, rgba(${light.rgbColor[0]}, ${light.rgbColor[1]}, ${light.rgbColor[2]}, 1) 100%)`
              : undefined,
            boxShadow: `0 0 ${30 * glowIntensity}px ${glowColor}, 0 0 ${60 * glowIntensity}px ${glowColor.replace(glowIntensity * 0.5 + '', glowIntensity * 0.2 + '')}`
          } : undefined}
        >
          <PowerIcon />
        </button>
      </div>

      {/* Section 2: Main Controls */}
      {showColorControls && (
        <div className="flex flex-col items-center gap-6">
          {/* Brightness slider */}
          {light.supportsBrightness && mainControl === 'brightness' && (
            <div className="w-full woow-animate-scale-in woow-delay-1">
              <div className="flex items-center justify-between px-1 mb-3">
                <div className="flex items-center gap-2 woow-label">
                  <span className="text-amber-500"><BrightnessIcon /></span>
                  <span>Brightness</span>
                </div>
                <span className="woow-value-badge" style={{
                  background: light.isOn ? 'rgba(245, 158, 11, 0.1)' : undefined,
                  color: light.isOn ? '#B45309' : undefined
                }}>
                  {brightnessPercent}%
                </span>
              </div>
              <WoowLightBrightnessControl
                brightness={light.brightness}
                disabled={light.isUnavailable || !light.isOn}
                onBrightnessChange={handleBrightnessChange}
                className="w-full"
              />
            </div>
          )}

          {/* Color wheel */}
          {light.supportsColor && mainControl === 'color' && (
            <div className="flex flex-col items-center gap-4 w-full woow-animate-scale-in woow-delay-1">
              <div className="flex items-center gap-2 woow-label">
                <ColorWheelIndicator />
                <span>Color</span>
              </div>
              <div className="relative">
                {/* Glow effect behind color picker */}
                {light.isOn && light.rgbColor && (
                  <div
                    className="absolute inset-0 rounded-full blur-xl opacity-40 -z-10 scale-110"
                    style={{
                      background: `rgba(${light.rgbColor[0]}, ${light.rgbColor[1]}, ${light.rgbColor[2]}, 0.6)`
                    }}
                  />
                )}
                <WoowColorRgbPicker
                  rgbColor={light.rgbColor}
                  hsColor={light.hsColor}
                  disabled={light.isUnavailable || !light.isOn}
                  onColorChange={(rgb) => handleColorChange(rgb)}
                />
              </div>
            </div>
          )}

          {/* Color temperature */}
          {light.supportsColorTemp && mainControl === 'color_temp' && (
            <div className="w-full woow-animate-scale-in woow-delay-1">
              <div className="flex items-center gap-2 woow-label px-1 mb-3">
                <TempIndicator />
                <span>Temperature</span>
              </div>
              <WoowColorTempPicker
                colorTemp={light.colorTemp}
                minMireds={light.minMireds}
                maxMireds={light.maxMireds}
                disabled={light.isUnavailable || !light.isOn}
                onColorTempChange={handleColorTempChange}
                className="w-full"
              />
            </div>
          )}

          {/* Section 3: Mode Selector Buttons - Enhanced styling */}
          {(light.supportsColor || light.supportsColorTemp) && (
            <div className="woow-animate-slide-up woow-delay-2">
              <WoowIconButtonGroup disabled={light.isUnavailable || !light.isOn}>
                {/* Brightness mode */}
                {light.supportsBrightness && (
                  <WoowIconButton
                    icon={<BrightnessIcon />}
                    label="Brightness"
                    selected={mainControl === 'brightness'}
                    onClick={() => setMainControl('brightness')}
                  />
                )}

                {/* Color mode */}
                {light.supportsColor && (
                  <WoowIconButton
                    icon={<ColorWheelIndicator />}
                    label="Color"
                    selected={mainControl === 'color'}
                    borderOnly
                    onClick={() => setMainControl('color')}
                  />
                )}

                {/* Color temp mode */}
                {light.supportsColorTemp && (
                  <WoowIconButton
                    icon={<TempIndicator />}
                    label="Color Temperature"
                    selected={mainControl === 'color_temp'}
                    borderOnly
                    onClick={() => setMainControl('color_temp')}
                  />
                )}

                {/* White mode */}
                {light.supportsWhite && (
                  <>
                    <WoowIconButtonSeparator />
                    <WoowIconButton
                      icon={<WhiteIcon />}
                      label="Set White"
                      onClick={() => light.setWhite()}
                    />
                  </>
                )}
              </WoowIconButtonGroup>
            </div>
          )}
        </div>
      )}

      {/* Section 4: Effect Selector - Enhanced styling */}
      {light.supportsEffects && light.effectList && light.effectList.length > 0 && (
        <div className="space-y-3 woow-animate-slide-up woow-delay-3">
          <label
            htmlFor="effect-select"
            className="woow-label px-1"
          >
            Effect
          </label>
          <select
            id="effect-select"
            value={light.effect ?? ''}
            disabled={light.isUnavailable || !light.isOn}
            onChange={(e) => light.setEffect(e.target.value)}
            className={cn(
              'woow-select',
              (light.isUnavailable || !light.isOn) && 'opacity-50 cursor-not-allowed'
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
    </div>
  );
}

export default WoowLightEntityControls;

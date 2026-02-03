'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import type { HassEntity } from '@/types/ha';
import { LightBrightnessSlider } from './LightBrightnessSlider';
import { LightColorTempPicker } from './LightColorTempPicker';
import { LightColorRgbPicker } from './LightColorRgbPicker';
import { IconButtonGroup, IconButton, IconButtonSeparator } from './IconButtonGroup';
import { FavoriteColors, type FavoriteColor } from './FavoriteColors';
import { useLightControl } from '../hooks/useLightControl';

type MainControl = 'brightness' | 'color_temp' | 'color';

export interface LightControlDialogProps {
  entity: HassEntity;
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: { entity_id: string | string[] }
  ) => Promise<void>;
  favoriteColors?: FavoriteColor[];
  editMode?: boolean;
  onClose?: () => void;
  className?: string;
}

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
    <path d="M2,3H5.5V6.3H21V3H24V21H21V17.7H5.5V21H2V3M5.5,14.7H21V9.3H5.5V14.7Z" />
  </svg>
);

export function LightControlDialog({
  entity,
  callService,
  favoriteColors = [],
  editMode = false,
  onClose,
  className,
}: LightControlDialogProps) {
  const [mainControl, setMainControl] = useState<MainControl>('brightness');

  const light = useLightControl({ entity, callService });
  const friendlyName = entity.attributes?.friendly_name ?? entity.entity_id;

  const stateOverride = light.brightness
    ? `${Math.round((light.brightness / 255) * 100)}%`
    : undefined;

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

  const showColorControls =
    light.supportsColorTemp || light.supportsColor || light.supportsBrightness;

  return (
    <div
      className={cn(
        'flex flex-col gap-6 p-6',
        'woow-glass-solid',
        'max-w-md mx-auto',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)] woow-display">
            {friendlyName}
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {light.isOn ? stateOverride ?? 'On' : 'Off'}
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'p-2 rounded-full',
              'text-[var(--color-text-secondary)]',
              'hover:bg-white/60 transition-colors'
            )}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-6">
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
              light.isOn
                ? 'bg-[var(--color-woow-yellow)] text-white shadow-[0_0_30px_rgba(245,158,11,0.4)]'
                : 'bg-white/70 text-[var(--color-text-secondary)]',
              light.isUnavailable && 'opacity-50 cursor-not-allowed'
            )}
          >
            <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
              {light.isOn ? (
                <path d="M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M2,12A10,10 0 0,1 12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z" />
              ) : (
                <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4Z" />
              )}
            </svg>
          </button>
        )}

        {showColorControls && (
          <>
            {light.supportsBrightness && mainControl === 'brightness' && (
              <LightBrightnessSlider
                brightness={light.brightness}
                disabled={light.isUnavailable}
                onBrightnessChange={handleBrightnessChange}
                className="w-full"
              />
            )}

            {light.supportsColor && mainControl === 'color' && (
              <LightColorRgbPicker
                rgbColor={light.rgbColor}
                hsColor={light.hsColor}
                disabled={light.isUnavailable}
                onColorChange={handleColorChange}
              />
            )}

            {light.supportsColorTemp && mainControl === 'color_temp' && (
              <LightColorTempPicker
                colorTemp={light.colorTemp}
                minMireds={light.minMireds}
                maxMireds={light.maxMireds}
                disabled={light.isUnavailable}
                onColorTempChange={handleColorTempChange}
                className="w-full"
              />
            )}

            <IconButtonGroup>
              {light.supportsBrightness && (
                <IconButton
                  icon={<PowerIcon />}
                  label="Toggle"
                  disabled={light.isUnavailable}
                  onClick={handleToggle}
                />
              )}

              {(light.supportsColor || light.supportsColorTemp) && (
                <>
                  <IconButtonSeparator />
                  <IconButton
                    icon={<BrightnessIcon />}
                    label="Brightness"
                    selected={mainControl === 'brightness'}
                    disabled={light.isUnavailable}
                    onClick={() => setMainControl('brightness')}
                  />
                </>
              )}

              {light.supportsColor && (
                <IconButton
                  icon={
                    <span
                      className="w-[30px] h-[30px] rounded-xl"
                      style={{
                        backgroundImage: 'url("/static/images/color_wheel.png")',
                        backgroundSize: 'cover',
                        background:
                          'conic-gradient(from 90deg, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))',
                      }}
                    />
                  }
                  label="Color"
                  selected={mainControl === 'color'}
                  borderOnly
                  disabled={light.isUnavailable}
                  onClick={() => setMainControl('color')}
                />
              )}

              {light.supportsColorTemp && (
                <IconButton
                  icon={
                    <span
                      className="w-[30px] h-[30px] rounded-xl"
                      style={{
                        background:
                          'linear-gradient(0deg, rgb(166, 209, 255) 0%, white 50%, rgb(255, 160, 0) 100%)',
                      }}
                    />
                  }
                  label="Color Temperature"
                  selected={mainControl === 'color_temp'}
                  borderOnly
                  disabled={light.isUnavailable}
                  onClick={() => setMainControl('color_temp')}
                />
              )}

              {light.supportsWhite && (
                <>
                  <IconButtonSeparator />
                  <IconButton
                    icon={<WhiteIcon />}
                    label="Set White"
                    disabled={light.isUnavailable}
                    onClick={handleSetWhite}
                  />
                </>
              )}
            </IconButtonGroup>

            {(favoriteColors.length > 0 || editMode) && (
              <FavoriteColors
                colors={favoriteColors}
                disabled={light.isUnavailable}
                editMode={editMode}
                onColorSelect={handleFavoriteColorSelect}
                className="w-full"
              />
            )}
          </>
        )}
      </div>

      {light.supportsEffects && light.effectList && light.effectList.length > 0 && (
        <div className="space-y-2">
          <label
            htmlFor="effect-select"
            className="text-sm font-medium text-[var(--color-text-secondary)]"
          >
            Effect
          </label>
          <select
            id="effect-select"
            value={light.effect ?? ''}
            disabled={light.isUnavailable}
            onChange={handleEffectChange}
            className={cn(
              'w-full px-4 py-3 rounded-[20px]',
              'bg-white/70 backdrop-blur-sm',
              'border border-transparent',
              'text-[var(--color-text-primary)]',
              'focus:outline-none focus:ring-[3px] focus:ring-[rgba(97,131,252,0.4)]',
              'transition-shadow duration-200',
              light.isUnavailable && 'opacity-50 cursor-not-allowed'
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

export default LightControlDialog;

'use client';

import React from 'react';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useSensorDisplay, SensorDeviceClass } from '../hooks/useSensorDisplay';

/**
 * WoowSensorEntityControls - HA Core compatible sensor display
 *
 * This component matches the structure of HA Core's more-info-sensor:
 * 1. State header with device class icon
 * 2. Large value display with unit
 * 3. State class indicator (if applicable)
 * 4. History graph placeholder (optional)
 */

// SVG Icons for sensor device classes
const TemperatureIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M15,13V5A3,3 0 0,0 12,2A3,3 0 0,0 9,5V13A5,5 0 0,0 7,17A5,5 0 0,0 12,22A5,5 0 0,0 17,17A5,5 0 0,0 15,13M12,4A1,1 0 0,1 13,5V8H11V5A1,1 0 0,1 12,4Z" />
  </svg>
);

const HumidityIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25Z" />
  </svg>
);

const PressureIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12H8A4,4 0 0,1 12,8V6M16.24,7.76L14.83,9.17C15.55,9.9 16,10.9 16,12H18C18,10.34 17.33,8.84 16.24,7.76Z" />
  </svg>
);

const PowerIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M11,21H5V19H11V21M19,10C19,11.38 18.5,12.63 17.66,13.59L18.73,14.66C19.9,13.35 20.5,11.68 20.5,10C20.5,6.37 17.63,3.5 14,3.5V5C16.76,5 19,7.24 19,10M14,1.5L9,6.5V10.5L14,15.5L19,10.5V6.5L14,1.5M14.5,13.09L10.5,9.09V7.91L14.5,3.91V13.09M3,21H1V3H3V21M5.5,12.5H7V11H5.5V12.5M5.5,15H7V13.5H5.5V15Z" />
  </svg>
);

const EnergyIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M11,21H5V19H11V21M19,10C19,11.38 18.5,12.63 17.66,13.59L18.73,14.66C19.9,13.35 20.5,11.68 20.5,10C20.5,6.37 17.63,3.5 14,3.5V5C16.76,5 19,7.24 19,10M14,1.5L9,6.5V10.5L14,15.5L19,10.5V6.5L14,1.5M14.5,13.09L10.5,9.09V7.91L14.5,3.91V13.09M3,21H1V3H3V21M5.5,12.5H7V11H5.5V12.5M5.5,15H7V13.5H5.5V15Z" />
  </svg>
);

const BatteryIcon = ({ level }: { level?: number }) => {
  if (level === undefined || level > 90) {
    return (
      <svg className="w-8 h-8 text-emerald-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16,20H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
      </svg>
    );
  }
  if (level > 50) {
    return (
      <svg className="w-8 h-8 text-emerald-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16,13H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
      </svg>
    );
  }
  if (level > 20) {
    return (
      <svg className="w-8 h-8 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16,17H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
      </svg>
    );
  }
  return (
    <svg className="w-8 h-8 text-red-500" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16,20H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
    </svg>
  );
};

const VoltageIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14,2H10L7,9H2L10,22V14H5L7,9H7V9L10,2M11,4L8.76,9H10V14.91L15.74,7H14V4H11Z" />
  </svg>
);

const IlluminanceIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z" />
  </svg>
);

const GenericSensorIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8Z" />
  </svg>
);

// Get icon for device class
function getDeviceClassIcon(deviceClass?: string, value?: number) {
  switch (deviceClass) {
    case SensorDeviceClass.TEMPERATURE:
      return <TemperatureIcon />;
    case SensorDeviceClass.HUMIDITY:
    case SensorDeviceClass.MOISTURE:
      return <HumidityIcon />;
    case SensorDeviceClass.PRESSURE:
    case SensorDeviceClass.ATMOSPHERIC_PRESSURE:
      return <PressureIcon />;
    case SensorDeviceClass.POWER:
    case SensorDeviceClass.APPARENT_POWER:
    case SensorDeviceClass.REACTIVE_POWER:
      return <PowerIcon />;
    case SensorDeviceClass.ENERGY:
    case SensorDeviceClass.ENERGY_STORAGE:
      return <EnergyIcon />;
    case SensorDeviceClass.BATTERY:
      return <BatteryIcon level={value} />;
    case SensorDeviceClass.VOLTAGE:
    case SensorDeviceClass.CURRENT:
      return <VoltageIcon />;
    case SensorDeviceClass.ILLUMINANCE:
      return <IlluminanceIcon />;
    default:
      return <GenericSensorIcon />;
  }
}

// Get color for device class
function getDeviceClassColor(deviceClass?: string, value?: number): string {
  switch (deviceClass) {
    case SensorDeviceClass.TEMPERATURE:
      return 'text-orange-500';
    case SensorDeviceClass.HUMIDITY:
    case SensorDeviceClass.MOISTURE:
      return 'text-sky-500';
    case SensorDeviceClass.PRESSURE:
    case SensorDeviceClass.ATMOSPHERIC_PRESSURE:
      return 'text-purple-500';
    case SensorDeviceClass.POWER:
    case SensorDeviceClass.APPARENT_POWER:
    case SensorDeviceClass.REACTIVE_POWER:
      return 'text-amber-500';
    case SensorDeviceClass.ENERGY:
    case SensorDeviceClass.ENERGY_STORAGE:
      return 'text-emerald-500';
    case SensorDeviceClass.BATTERY:
      if (value !== undefined) {
        if (value > 50) return 'text-emerald-500';
        if (value > 20) return 'text-amber-500';
        return 'text-red-500';
      }
      return 'text-emerald-500';
    case SensorDeviceClass.VOLTAGE:
    case SensorDeviceClass.CURRENT:
      return 'text-red-500';
    case SensorDeviceClass.ILLUMINANCE:
      return 'text-yellow-500';
    default:
      return 'text-[var(--color-woow-blue)]';
  }
}

export interface WoowSensorEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowSensorEntityControls({
  entity,
  className,
}: WoowSensorEntityControlsProps) {
  const sensor = useSensorDisplay({ entity });

  const iconColor = getDeviceClassColor(sensor.deviceClass, sensor.numericValue);

  return (
    <div className={cn('flex flex-col gap-6 p-2', className)}>
      {/* Section 1: State Header */}
      <div className="flex flex-col gap-1">
        <span className="text-xl font-semibold text-[var(--color-text-primary)] font-display tracking-tight">
          {sensor.friendlyName}
        </span>
        {sensor.deviceClass && (
          <span className="text-xs text-[var(--color-text-tertiary)] font-body capitalize">
            {sensor.deviceClass.replace(/_/g, ' ')}
          </span>
        )}
      </div>

      {/* Section 2: Large Value Display */}
      <div className={cn(
        'flex flex-col items-center py-8 rounded-[20px]',
        'bg-white/70 backdrop-blur-sm border border-transparent',
        'woow-animate-fade-in'
      )}>
        <div className={cn('mb-4', iconColor)}>
          {getDeviceClassIcon(sensor.deviceClass, sensor.numericValue)}
        </div>

        {sensor.isUnavailable || sensor.isUnknown ? (
          <p className="text-2xl font-semibold text-[var(--color-text-tertiary)] font-display">
            {sensor.displayValue}
          </p>
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-[var(--color-text-primary)] font-display">
              {sensor.state}
            </span>
            {sensor.unit && (
              <span className="text-xl text-[var(--color-text-secondary)] font-body">
                {sensor.unit}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Section 3: State Class Indicator */}
      {sensor.stateClass && (
        <div className={cn(
          'flex items-center justify-center gap-2 py-3 rounded-[20px]',
          'bg-white/50 backdrop-blur-sm border border-transparent',
          'woow-animate-fade-in'
        )}>
          <span className="text-sm text-[var(--color-text-secondary)] font-body">
            State class:
          </span>
          <span className="text-sm font-medium text-[var(--color-text-primary)] font-body capitalize">
            {sensor.stateClass.replace(/_/g, ' ')}
          </span>
        </div>
      )}

      {/* Section 4: Last Reset (for total sensors) */}
      {sensor.lastReset && (
        <div className={cn(
          'text-center text-xs text-[var(--color-text-tertiary)] font-body',
          'woow-animate-fade-in'
        )}>
          Last reset: {new Date(sensor.lastReset).toLocaleString()}
        </div>
      )}
    </div>
  );
}

export default WoowSensorEntityControls;

'use client';

import React from 'react';
import type { HassEntity } from '@/types/ha';
import { cn } from '@/lib/utils';
import { useBinarySensorDisplay, BinarySensorDeviceClass } from '../hooks/useBinarySensorDisplay';

/**
 * WoowBinarySensorEntityControls - HA Core compatible binary sensor display
 *
 * This component matches the structure of HA Core's more-info-binary_sensor:
 * 1. State header with device class icon
 * 2. Large status indicator
 * 3. State description
 */

// SVG Icons for binary sensor device classes
const DoorOpenIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3C10.89,3 10,3.89 10,5V7H6A2,2 0 0,0 4,9V19A2,2 0 0,0 6,21H18A2,2 0 0,0 20,19V9A2,2 0 0,0 18,7H14V5C14,3.89 13.11,3 12,3M12,5V7H14V5H12M6,9H18V19H6V9M15,13V15H9V13H15Z" />
  </svg>
);

const DoorClosedIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8,3A2,2 0 0,0 6,5V21H18V5A2,2 0 0,0 16,3H8M8,5H16V19H8V5M13,11V13H15V11H13Z" />
  </svg>
);

const MotionDetectedIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z" />
  </svg>
);

const MotionClearIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z" />
  </svg>
);

const MoistureIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25Z" />
  </svg>
);

const SmokeIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.66,11.2C17.43,10.9 17.15,10.64 16.89,10.38C16.22,9.78 15.46,9.35 14.82,8.72C13.33,7.26 13,4.85 13.95,3C13,3.23 12.17,3.75 11.46,4.32C8.87,6.4 7.85,10.07 9.07,13.22C9.11,13.32 9.15,13.42 9.15,13.55C9.15,13.77 9,13.97 8.8,14.05C8.57,14.15 8.33,14.09 8.14,13.93C8.08,13.88 8.04,13.83 8,13.76C6.87,12.33 6.69,10.28 7.45,8.64C5.78,10 4.87,12.3 5,14.47C5.06,14.97 5.12,15.47 5.29,15.97C5.43,16.57 5.7,17.17 6,17.7C7.08,19.43 8.95,20.67 10.96,20.92C13.1,21.19 15.39,20.8 17.03,19.32C18.86,17.66 19.5,15 18.56,12.72L18.43,12.46C18.22,12 17.66,11.2 17.66,11.2M14.5,17.5C14.22,17.74 13.76,18 13.4,18.1C12.28,18.5 11.16,17.94 10.5,17.28C11.69,17 12.4,16.12 12.61,15.23C12.78,14.43 12.46,13.77 12.33,13C12.21,12.26 12.23,11.63 12.5,10.94C12.69,11.32 12.89,11.7 13.13,12C13.9,13 15.11,13.44 15.37,14.8C15.41,14.94 15.43,15.08 15.43,15.23C15.46,16.05 15.1,16.95 14.5,17.5H14.5Z" />
  </svg>
);

const SafetyIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7A2,2 0 0,1 14,9A2,2 0 0,1 12,11A2,2 0 0,1 10,9A2,2 0 0,1 12,7M12,17A7,7 0 0,1 5,10H7A5,5 0 0,0 12,15A5,5 0 0,0 17,10H19A7,7 0 0,1 12,17Z" />
  </svg>
);

const ConnectivityIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,21L15.6,16.2C14.6,15.45 13.35,15 12,15C10.65,15 9.4,15.45 8.4,16.2L12,21M12,3C7.95,3 4.21,4.34 1.2,6.6L3,9C5.5,7.12 8.62,6 12,6C15.38,6 18.5,7.12 21,9L22.8,6.6C19.79,4.34 16.05,3 12,3M12,9C9.3,9 6.81,9.89 4.8,11.4L6.6,13.8C8.1,12.67 9.97,12 12,12C14.03,12 15.9,12.67 17.4,13.8L19.2,11.4C17.19,9.89 14.7,9 12,9Z" />
  </svg>
);

const DisconnectedIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,21L15.6,16.2C14.6,15.45 13.35,15 12,15C10.65,15 9.4,15.45 8.4,16.2L12,21M12,3C7.95,3 4.21,4.34 1.2,6.6L3,9C5.5,7.12 8.62,6 12,6C15.38,6 18.5,7.12 21,9L22.8,6.6C19.79,4.34 16.05,3 12,3M2.92,2.92L1.5,4.34L4.07,6.91L3,9C5.5,7.12 8.62,6 12,6C13.05,6 14.07,6.11 15.05,6.3L17.12,8.37C18.27,8.84 19.35,9.44 20.33,10.17L22.16,7.84L19.66,10.34L20.5,11.18L22.66,8.16C23.11,8.59 23.54,9.04 23.95,9.5L22.12,11.78L22.88,12.54C22.96,12.66 23.04,12.78 23.11,12.91L19.66,12.91L19.66,14.91L21.11,14.91C20.5,16.33 19.5,17.55 18.23,18.43L19.66,19.87L21.08,18.44L2.92,2.92Z" />
  </svg>
);

const ProblemIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z" />
  </svg>
);

const OkIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M11,16.5L6.5,12L7.91,10.59L11,13.67L16.59,8.09L18,9.5L11,16.5Z" />
  </svg>
);

const BatteryLowIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16,20H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z" />
  </svg>
);

const GenericOnIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2Z" />
  </svg>
);

const GenericOffIcon = () => (
  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4Z" />
  </svg>
);

// Get icon for device class and state
function getDeviceClassIcon(deviceClass?: string, isOn?: boolean) {
  switch (deviceClass) {
    case BinarySensorDeviceClass.DOOR:
    case BinarySensorDeviceClass.GARAGE_DOOR:
    case BinarySensorDeviceClass.WINDOW:
    case BinarySensorDeviceClass.OPENING:
      return isOn ? <DoorOpenIcon /> : <DoorClosedIcon />;
    case BinarySensorDeviceClass.MOTION:
    case BinarySensorDeviceClass.OCCUPANCY:
    case BinarySensorDeviceClass.PRESENCE:
    case BinarySensorDeviceClass.MOVING:
      return isOn ? <MotionDetectedIcon /> : <MotionClearIcon />;
    case BinarySensorDeviceClass.MOISTURE:
      return <MoistureIcon />;
    case BinarySensorDeviceClass.SMOKE:
    case BinarySensorDeviceClass.GAS:
    case BinarySensorDeviceClass.CO:
      return <SmokeIcon />;
    case BinarySensorDeviceClass.SAFETY:
    case BinarySensorDeviceClass.TAMPER:
      return <SafetyIcon />;
    case BinarySensorDeviceClass.CONNECTIVITY:
      return isOn ? <ConnectivityIcon /> : <DisconnectedIcon />;
    case BinarySensorDeviceClass.PROBLEM:
      return isOn ? <ProblemIcon /> : <OkIcon />;
    case BinarySensorDeviceClass.BATTERY:
      return <BatteryLowIcon />;
    default:
      return isOn ? <GenericOnIcon /> : <GenericOffIcon />;
  }
}

export interface WoowBinarySensorEntityControlsProps {
  entity: HassEntity;
  className?: string;
}

export function WoowBinarySensorEntityControls({
  entity,
  className,
}: WoowBinarySensorEntityControlsProps) {
  const sensor = useBinarySensorDisplay({ entity });

  // Get background color based on state
  const getBgColor = () => {
    if (sensor.isUnavailable) return 'bg-white/10';
    if (sensor.config.isNormallyOff && sensor.isOn) {
      // Alert state (on is bad)
      return 'bg-red-500/10';
    }
    if (!sensor.config.isNormallyOff && sensor.isOn) {
      // Normal active state
      return 'bg-[rgba(97,131,252,0.1)]';
    }
    return 'bg-emerald-500/10';
  };

  // Get border color based on state
  const getBorderColor = () => {
    if (sensor.isUnavailable) return 'border-white/20';
    if (sensor.config.isNormallyOff && sensor.isOn) {
      return 'border-red-500/30';
    }
    if (!sensor.config.isNormallyOff && sensor.isOn) {
      return 'border-[rgba(97,131,252,0.3)]';
    }
    return 'border-emerald-500/30';
  };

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

      {/* Section 2: Large Status Indicator */}
      <div className={cn(
        'flex flex-col items-center py-10 rounded-[20px] border-2 transition-all duration-300',
        getBgColor(),
        getBorderColor(),
        'woow-animate-fade-in'
      )}>
        <div className={cn(
          'mb-4 transition-all duration-300',
          sensor.displayColor,
          sensor.config.isNormallyOff && sensor.isOn && 'animate-pulse'
        )}>
          {getDeviceClassIcon(sensor.deviceClass, sensor.isOn)}
        </div>
        <p className={cn(
          'text-3xl font-semibold font-display',
          sensor.displayColor
        )}>
          {sensor.displayLabel}
        </p>
      </div>
    </div>
  );
}

export default WoowBinarySensorEntityControls;

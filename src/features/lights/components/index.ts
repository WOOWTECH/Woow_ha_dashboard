// Legacy components (kept for backward compatibility)
export { ControlSlider } from './ControlSlider';
export type { ControlSliderProps, ControlSliderRef } from './ControlSlider';

export { LightBrightnessSlider } from './LightBrightnessSlider';
export type { LightBrightnessSliderProps } from './LightBrightnessSlider';

export { LightColorTempPicker } from './LightColorTempPicker';
export type { LightColorTempPickerProps } from './LightColorTempPicker';

export { LightColorRgbPicker } from './LightColorRgbPicker';
export type { LightColorRgbPickerProps } from './LightColorRgbPicker';

export { IconButtonGroup, IconButton, IconButtonSeparator } from './IconButtonGroup';
export type { IconButtonGroupProps, IconButtonProps, IconButtonSeparatorProps } from './IconButtonGroup';

export { FavoriteColors } from './FavoriteColors';
export type { FavoriteColorsProps, FavoriteColor } from './FavoriteColors';

export { LightControlDialog } from './LightControlDialog';
export type { LightControlDialogProps } from './LightControlDialog';

// ============================================
// Woowtech HA Core-compatible components
// These components preserve HA Core interaction logic
// with Woowtech visual styling
// ============================================

// Core slider with haptic feedback
export { WoowControlSlider } from './WoowControlSlider';
export type { WoowControlSliderProps, WoowControlSliderRef } from './WoowControlSlider';

// Brightness control (0-255 HA format)
export { WoowLightBrightnessControl } from './WoowLightBrightnessControl';
export type { WoowLightBrightnessControlProps } from './WoowLightBrightnessControl';

// Color temperature picker (mireds)
export { WoowColorTempPicker } from './WoowColorTempPicker';
export type { WoowColorTempPickerProps } from './WoowColorTempPicker';

// RGB color wheel picker
export { WoowColorRgbPicker } from './WoowColorRgbPicker';
export type { WoowColorRgbPickerProps } from './WoowColorRgbPicker';

// Icon button group for mode selection
export {
  WoowIconButtonGroup,
  WoowIconButton,
  WoowIconButtonSeparator,
} from './WoowIconButtonGroup';
export type {
  WoowIconButtonGroupProps,
  WoowIconButtonProps,
  WoowIconButtonSeparatorProps,
} from './WoowIconButtonGroup';

// Main light control dialog (HA Core more-info-light equivalent)
export { WoowLightControlDialog } from './WoowLightControlDialog';
export type { WoowLightControlDialogProps } from './WoowLightControlDialog';

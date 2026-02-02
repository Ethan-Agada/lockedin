/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from "react-native";

const tintColorLight = '#8B5CF6';
const tintColorDark = '#A78BFA';

export const Colors = {
  light: {
    text: '#1F2937',
    textSecondary: '#6B7280',
    background: '#FFFFFF',
    backgroundSecondary: '#F9FAFB',
    tint: tintColorLight,
    icon: '#9CA3AF',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorLight,
    border: '#E5E7EB',
    card: '#FFFFFF',
    input: '#F3F4F6',
    primary: '#8B5CF6',
    primaryForeground: '#FFFFFF',
    secondary: '#10B981',
    accent: '#F472B6',
    error: '#EF4444',
    success: '#10B981',
    warning: '#F59E0B',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#A1A1AA', // Zinc 400
    background: '#050505', // Almost black
    backgroundSecondary: '#111015',
    tint: tintColorDark,
    icon: '#A1A1AA',
    tabIconDefault: '#71717A',
    tabIconSelected: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.1)',
    card: 'rgba(30, 30, 35, 0.6)', // Glass-like
    input: 'rgba(255, 255, 255, 0.05)',
    primary: '#FFFFFF',
    primaryForeground: '#000000',
    secondary: '#10B981',
    accent: '#F472B6',
    error: '#EF4444',
    success: '#10B981',
    warning: '#F59E0B',
  },
  fun: {
    text: '#000000',
    textSecondary: '#4B5563', 
    background: '#FFF0F5', // Lavender Blush / Soft Pink
    backgroundSecondary: '#FFFFFF',
    tint: '#000000', // Black tint for icons
    icon: '#000000',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: '#000000',
    border: '#000000', // Solid Black Border
    card: '#FFFFFF', 
    input: '#FFFFFF',
    primary: '#A78BFA', // Soft Purple
    primaryForeground: '#000000',
    secondary: '#FCD34D', // Yellow
    accent: '#F472B6', // Pink
    error: '#EF4444',
    success: '#10B981',
    warning: '#F59E0B',
  },
};

export const Glass = {
  intensity: 40,
  tint: 'dark',
  border: {
    width: 1,
    color: 'rgba(255, 255, 255, 0.1)',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

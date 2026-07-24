import { createContext, useContext } from 'react';
import { Platform } from 'react-native';

export type ThemeMode = 'dark' | 'light';

const fonts = {
  displayFont: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  monoFont: Platform.OS === 'ios' ? 'Chalkboard SE' : Platform.OS === 'android' ? 'sans-serif-rounded' : 'Verdana',
};

// "Daytime" — bright, warm, kid-friendly default.
export const lightTheme = {
  mode: 'light' as const,
  bg: '#fff9f0',
  bgAlt: '#ffffff',
  fg: '#3a2e27',
  fgDim: '#7a6a5d',
  fgFaint: '#b3a395',
  accent: '#ff7a59',
  border: '#f0dfc8',
  danger: '#e5484d',
  success: '#2fae66',
  primary: '#5b8def',
  secondary: '#ffc542',
  tertiary: '#9b6bff',
  ...fonts,
};

// "Nighttime" — still colorful, deep indigo instead of flat black.
export const darkTheme = {
  mode: 'dark' as const,
  bg: '#1b1b3a',
  bgAlt: '#24244a',
  fg: '#fdf6ec',
  fgDim: '#c9c4e0',
  fgFaint: '#8a84b0',
  accent: '#ff9466',
  border: '#33335c',
  danger: '#ff6b6b',
  success: '#4ade9a',
  primary: '#7fa8ff',
  secondary: '#ffd166',
  tertiary: '#c084fc',
  ...fonts,
};

export type Theme = typeof lightTheme;

export const THEME_STORAGE_KEY = 'language-pocket:themeMode';

export const ThemeContext = createContext<Theme>(lightTheme);
export const ThemeModeContext = createContext<{ mode: ThemeMode; toggleMode: () => void }>({
  mode: 'light',
  toggleMode: () => {},
});

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export function useThemeMode() {
  return useContext(ThemeModeContext);
}

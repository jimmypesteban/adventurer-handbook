import { createContext, useContext } from 'react';

export type ThemeMode = 'dark' | 'light';

const fonts = {
  displayFont: 'HYWenHei_85W_Heavy',
  monoFont: 'HYWenHei_55W_Book',
};

// "Daytime" — aged parchment, ink-brown trim, wax-seal red. Adventurer's field journal.
export const lightTheme = {
  mode: 'light' as const,
  bg: '#ece0c4',
  bgAlt: '#f8f1dc',
  fg: '#3b2f1e',
  fgDim: '#6b5738',
  fgFaint: '#a08b64',
  accent: '#b5482f',
  border: '#8c7355',
  danger: '#a83a2c',
  success: '#4a7c4e',
  primary: '#3d6d8c',
  secondary: '#b8860b',
  tertiary: '#6b4c8a',
  ...fonts,
};

// "Nighttime" — writing by candlelight, dark leather cover, brass stitching.
export const darkTheme = {
  mode: 'dark' as const,
  bg: '#1e1810',
  bgAlt: '#2a2318',
  fg: '#e8d9b5',
  fgDim: '#c2ad84',
  fgFaint: '#83734f',
  accent: '#d1684a',
  border: '#a68a5c',
  danger: '#e2685a',
  success: '#7fbf83',
  primary: '#7ab3d1',
  secondary: '#d1a94a',
  tertiary: '#a888c9',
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

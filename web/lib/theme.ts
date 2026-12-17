// dark/light mode bausteine

export type Theme = 'dark' | 'light';

// namen für localStorage
export const THEME_STORAGE_KEY = 'bidcore-theme';

// farbe der browser-leiste auf dem handy (meta theme-color), gleich wie --background
export const THEME_COLORS = {
  dark: '#0f0a1a',
  light: '#f4f1f8',
};

// alles, was nicht "light" ist, wird dark (auch null oder müll im storage)
export function parseTheme(value: string | null | undefined): Theme {
  if (value === 'light') {
    return 'light';
  }
  return 'dark';
}

// dark -> light, light -> dark
export function getNextTheme(theme: Theme): Theme {
  if (theme === 'dark') {
    return 'light';
  }
  return 'dark';
}

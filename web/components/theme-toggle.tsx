'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';
import { MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  THEME_COLORS,
  THEME_STORAGE_KEY,
  getNextTheme,
  parseTheme,
  type Theme,
} from '@/lib/theme';

// setzt theme auf <html> und färbt browser-leiste entsprechend
function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[theme]);
  }
}

// liest theme aus localStorage
function readStoredTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'dark';
  }
}

// im browser: das aktuelle theme steht direkt auf <html>
function getTheme(): Theme {
  return parseTheme(document.documentElement.getAttribute('data-theme'));
}

// auf dem server gibt es kein <html> zum lesen: dort ist es immer dark
function getServerTheme(): Theme {
  return 'dark';
}

// sagt react bescheid, sobald sich data-theme auf <html> ändert
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  // aufräumen, wenn der button verschwindet
  return () => observer.disconnect();
}

// mond/sonne-button im header
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  // einmal nach dem laden: gespeicherte wahl anwenden.
  // setzt theme-color und repariert data-theme, falls react es im dev-modus gelöscht hat
  useLayoutEffect(() => {
    applyTheme(readStoredTheme());
  }, []);

  function handleClick() {
    const nextTheme = getNextTheme(theme);
    applyTheme(nextTheme);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ohne speicher gilt die wahl nur bis zum neuladen
    }
  }

  // mond = dark mode, sonne = light mode
  let icon = <SunIcon />;
  if (theme === 'dark') {
    icon = <MoonIcon />;
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      // fester name, der zustand steckt in aria-pressed (wie beim watch-button)
      aria-label="Dark mode"
      aria-pressed={theme === 'dark'}
      onClick={handleClick}
    >
      {icon}
    </Button>
  );
}

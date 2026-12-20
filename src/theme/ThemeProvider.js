import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { createThemedStyles } from './appStyles';
import { fonts, getTheme, radii, spacing, themes } from './theme';

const STORAGE_KEY = 'dzital_theme_preference_v1';
let memoryPreference = 'system';

function readSavedPreference() {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    }
  } catch {
    // ignore storage errors
  }
  return memoryPreference;
}

function writeSavedPreference(pref) {
  memoryPreference = pref;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, pref);
    }
  } catch {
    // ignore storage errors
  }
}

const ThemeContext = createContext({
  preference: 'system',
  mode: 'light',
  theme: themes.light,
  themedStyles: createThemedStyles(themes.light),
  spacing,
  radii,
  fonts,
  setPreference: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children, initialPreference }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState(
    initialPreference || readSavedPreference()
  );

  useEffect(() => {
    if (initialPreference) {
      setPreferenceState(initialPreference);
    }
  }, [initialPreference]);

  const setPreference = useCallback((nextPref) => {
    const valid =
      nextPref === 'light' || nextPref === 'dark' || nextPref === 'system'
        ? nextPref
        : 'system';
    setPreferenceState(valid);
    writeSavedPreference(valid);
  }, []);

  const resolvedMode =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const toggleTheme = useCallback(() => {
    setPreference(resolvedMode === 'dark' ? 'light' : 'dark');
  }, [resolvedMode, setPreference]);

  const value = useMemo(() => {
    const theme = getTheme(resolvedMode);
    return {
      preference,
      mode: resolvedMode,
      theme,
      themedStyles: createThemedStyles(theme),
      spacing,
      radii,
      fonts,
      setPreference,
      toggleTheme,
    };
  }, [preference, resolvedMode, setPreference, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
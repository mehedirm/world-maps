import { useCallback, useEffect, useState } from 'react';
import type { AtlasPreferences } from '../types/atlas';

const STORAGE_KEY = 'world_atlas_preferences_v2';

export const DEFAULT_PREFERENCES: AtlasPreferences = {
  language: 'en',
  theme: 'light',
  defaultZoom: 2,
  showGraticule: true,
  showMajorParallels: true,
  showLabels: true,
  showOnlineTiles: false,
  showPhysicalMarkers: true,
};

function readInitialPreferences(): AtlasPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_PREFERENCES;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('world_atlas_preferences_v1');
    if (!raw) {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return {
        ...DEFAULT_PREFERENCES,
        theme: prefersDark ? 'dark' : 'light',
      };
    }
    const parsed = JSON.parse(raw) as Partial<AtlasPreferences>;
    return {
      language: parsed.language === 'bn' ? 'bn' : 'en',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      defaultZoom:
        typeof parsed.defaultZoom === 'number' && parsed.defaultZoom >= 1.5 && parsed.defaultZoom <= 6
          ? parsed.defaultZoom
          : DEFAULT_PREFERENCES.defaultZoom,
      showGraticule:
        typeof parsed.showGraticule === 'boolean'
          ? parsed.showGraticule
          : DEFAULT_PREFERENCES.showGraticule,
      showMajorParallels:
        typeof parsed.showMajorParallels === 'boolean'
          ? parsed.showMajorParallels
          : DEFAULT_PREFERENCES.showMajorParallels,
      showLabels:
        typeof parsed.showLabels === 'boolean' ? parsed.showLabels : DEFAULT_PREFERENCES.showLabels,
      showOnlineTiles:
        typeof parsed.showOnlineTiles === 'boolean'
          ? parsed.showOnlineTiles
          : DEFAULT_PREFERENCES.showOnlineTiles,
      showPhysicalMarkers:
        typeof parsed.showPhysicalMarkers === 'boolean'
          ? parsed.showPhysicalMarkers
          : DEFAULT_PREFERENCES.showPhysicalMarkers,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<AtlasPreferences>(readInitialPreferences);

  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = preferences.language;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [preferences]);

  const updatePreference = useCallback(
    <K extends keyof AtlasPreferences>(key: K, value: AtlasPreferences[K]) => {
      setPreferences((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  return {
    preferences,
    updatePreference,
    resetPreferences,
  };
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { CustomizableKeys, DefaultKeys } from "./preferences";
import { ThReadAloudPref } from "./readAloudPreferences";
import {
  ThReadAloudPreferencesContext,
  defaultReadAloudPreferencesContextValue,
} from "./ThReadAloudPreferencesContext";

import { ThReadAloudMemoryPreferencesAdapter } from "./adapters/ThReadAloudMemoryPreferencesAdapter";
import { ThReadAloudPreferencesAdapter } from "./adapters/ThReadAloudPreferencesAdapter";

type Props<K extends CustomizableKeys = DefaultKeys> = {
  adapter?: ThReadAloudPreferencesAdapter<K>;
  initialPreferences?: ThReadAloudPref<K>;
  children: React.ReactNode;
};

export const ThReadAloudPreferencesProvider = <K extends CustomizableKeys = DefaultKeys>({
  adapter,
  initialPreferences,
  children,
}: Props<K>) => {
  const effectiveAdapter = useMemo(() => {
    return adapter || new ThReadAloudMemoryPreferencesAdapter<K>(
      initialPreferences || defaultReadAloudPreferencesContextValue.preferences as ThReadAloudPref<K>
    );
  }, [adapter, initialPreferences]);

  const [preferences, setPreferences] = useState<ThReadAloudPref<K>>(
    initialPreferences || defaultReadAloudPreferencesContextValue.preferences as ThReadAloudPref<K>
  );

  const handlePreferenceChange = useCallback((newPrefs: ThReadAloudPref<K>) => {
    setPreferences(prev =>
      JSON.stringify(prev) === JSON.stringify(newPrefs) ? prev : newPrefs
    );
  }, []);

  useEffect(() => {
    effectiveAdapter.subscribe(handlePreferenceChange);
    return () => {
      effectiveAdapter.unsubscribe(handlePreferenceChange);
    };
  }, [effectiveAdapter, handlePreferenceChange]);

  const contextValue = useMemo(() => ({
    preferences,
    updatePreferences: (newPrefs: ThReadAloudPref<K>) => {
      effectiveAdapter.setPreferences(newPrefs);
    },
  }), [preferences, effectiveAdapter]);

  return (
    <ThReadAloudPreferencesContext.Provider value={ contextValue }>
      { children }
    </ThReadAloudPreferencesContext.Provider>
  );
};

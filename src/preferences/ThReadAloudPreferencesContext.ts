"use client";

import { createContext } from "react";
import { defaultReadAloudPreferences } from "./models";
import { CustomizableKeys, DefaultKeys } from "./preferences";
import { ThReadAloudPref } from "./readAloudPreferences";

export interface ReadAloudPreferencesContextValue<K extends CustomizableKeys = DefaultKeys> {
  preferences: ThReadAloudPref<K>;
  updatePreferences: (prefs: ThReadAloudPref<K>) => void;
}

export const ThReadAloudPreferencesContext = createContext<ReadAloudPreferencesContextValue<any> | null>(null);

export const defaultReadAloudPreferencesContextValue: ReadAloudPreferencesContextValue<DefaultKeys> = {
  preferences: defaultReadAloudPreferences as ThReadAloudPref<DefaultKeys>,
  updatePreferences: () => {
    throw new Error("updatePreferences must be used within a ThReadAloudPreferencesProvider");
  },
};

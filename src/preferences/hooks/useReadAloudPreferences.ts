"use client";

import { useContext } from "react";
import { ThReadAloudPreferencesContext } from "../ThReadAloudPreferencesContext";
import { CustomizableKeys, DefaultKeys } from "../preferences";
import { ThReadAloudPref } from "../readAloudPreferences";

export const useReadAloudPreferences = <K extends CustomizableKeys = DefaultKeys>() => {
  const context = useContext(ThReadAloudPreferencesContext);

  if (!context) {
    throw new Error("useReadAloudPreferences must be used within a ThReadAloudPreferencesProvider");
  }

  return {
    preferences: context.preferences as ThReadAloudPref<K>,
    updatePreferences: context.updatePreferences as (prefs: ThReadAloudPref<K>) => void,
  };
};

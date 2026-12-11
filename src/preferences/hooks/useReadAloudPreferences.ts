"use client";

import { useContext } from "react";
import { ThPreferencesContext } from "../ThPreferencesContext";
import { CustomizableKeys, DefaultKeys, ThReadAloudPref } from "../preferences";
import { defaultReadAloudPreferences } from "../models";

export const useReadAloudPreferences = <K extends CustomizableKeys = DefaultKeys>(): ThReadAloudPref<K> => {
  const context = useContext(ThPreferencesContext);

  return (context?.preferences.readAloud ?? defaultReadAloudPreferences) as ThReadAloudPref<K>;
};

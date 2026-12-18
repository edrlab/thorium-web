"use client";

import { ReactNode, useMemo } from "react";
import { useStore } from "react-redux";

import { DefaultKeys } from "@/preferences/preferences";
import { ThReadAloudPref } from "@/preferences/readAloudPreferences";
import { defaultReadAloudPreferences } from "@/preferences/models";

import { ThReadAloudPreferencesProvider } from "@/preferences/ThReadAloudPreferencesProvider";
import { ThReduxReadAloudPreferencesAdapter } from "@/lib/ThReduxReadAloudPreferencesAdapter";

import { RootState } from "@/lib/store";

export const StatefulReadAloudPreferencesProvider = ({
  children,
  initialPreferences = defaultReadAloudPreferences as ThReadAloudPref<DefaultKeys>
}: {
  children: ReactNode;
  initialPreferences?: ThReadAloudPref<DefaultKeys>;
}) => {
  const store = useStore<RootState>();

  const adapter = useMemo(() => {
    return new ThReduxReadAloudPreferencesAdapter<DefaultKeys>(store, initialPreferences);
  }, [store, initialPreferences]);

  return (
    <ThReadAloudPreferencesProvider adapter={ adapter }>
      { children }
    </ThReadAloudPreferencesProvider>
  );
};

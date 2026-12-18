"use client";

import { useMemo } from "react";

import { IKeyboardPeripheralsConfig } from "@readium/navigator";

import { useActionsPreferences } from "@/preferences/hooks/useActionsPreferences";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";

import { toActionPeripheralType, toDockingPeripheralType } from "@/helpers/peripherals";

export const useReadAloudStandaloneKeyboardPeripherals = (): IKeyboardPeripheralsConfig => {
  const { docking } = useActionsPreferences();
  const { preferences } = useReadAloudPreferences();
  const { primary, secondary } = preferences.standalone.actions;

  return useMemo(() => {
    const config: IKeyboardPeripheralsConfig = [];
    const allKeys = { ...primary.keys, ...secondary.keys };
    const displayOrder = [...primary.displayOrder, ...secondary.displayOrder] as string[];

    for (const [key, tokens] of Object.entries(allKeys)) {
      const shortcut = tokens?.shortcut;
      if (shortcut && displayOrder.includes(key)) config.push({ type: toActionPeripheralType(key), keyCombos: shortcut.keyCombos });
    }

    for (const [key, tokens] of Object.entries(docking.keys)) {
      if (tokens?.shortcut) config.push({ type: toDockingPeripheralType(key), keyCombos: tokens.shortcut.keyCombos });
    }

    return config;
  }, [primary, secondary, docking.keys]);
};

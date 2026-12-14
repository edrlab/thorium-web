"use client";

import { useMemo } from "react";

import { ThActionsKeys, ThMiniPlayerTypes, defaultReadAloudAction } from "@/preferences/models";

import { useAppSelector } from "@/lib/hooks";
import { makeBreakpointsMap } from "@/core/Helpers/breakpointsMap";

import { usePreferences } from "@/preferences/hooks/usePreferences";

export const useReadAloudMiniPlayerType = () => {
  const { preferences } = usePreferences();
  const breakpoint = useAppSelector(state => state.theming.breakpoint);

  const miniPlayerPref = preferences.actions.keys[ThActionsKeys.readAloud]?.miniPlayer ?? defaultReadAloudAction.miniPlayer;

  const defaultType = miniPlayerPref.defaultType;
  const breakpointsPref = miniPlayerPref.breakpoints;
  const typeMap = useMemo(() => makeBreakpointsMap<ThMiniPlayerTypes>({
    defaultValue: defaultType,
    fromEnum: ThMiniPlayerTypes,
    pref: breakpointsPref
  }), [defaultType, breakpointsPref]);

  return breakpoint && typeMap[breakpoint] || defaultType;
};

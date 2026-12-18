"use client";

import { useCallback, useMemo } from "react";

import { ReadAloudAutoPause } from "@readium/navigator";
import { ThReadAloudProsodyPreset } from "@/preferences/preferences";
import {
  ThReadAloudKeys,
  ThReadAloudProsodyKeys,
  ThReadAloudProsodyPresetKeys,
  defaultReadAloudProsodyPresets
} from "@/preferences/models";
import { getPreferenceKey } from "../../../../Settings/helpers/settingsKeyMapping";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useReadAloudNavigator } from "@/core/Hooks/ReadAloud/useReadAloudNavigator";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  ProsodyValues,
  setReadAloudProsodyEffective,
  setReadAloudProsodyPreset
} from "@/lib/readAloudSettingsReducer";

type KeyedPresetKeys = Exclude<ThReadAloudProsodyPresetKeys, ThReadAloudProsodyPresetKeys.default | ThReadAloudProsodyPresetKeys.custom>;

// Values left out are null, so that the navigator's defaults apply
const toValues = (preset: ThReadAloudProsodyPreset | ProsodyValues | undefined): Required<ProsodyValues> => ({
  [ThReadAloudProsodyKeys.rate]: preset?.[ThReadAloudProsodyKeys.rate] ?? null,
  [ThReadAloudProsodyKeys.pauseDuration]: preset?.[ThReadAloudProsodyKeys.pauseDuration] ?? null,
  [ThReadAloudProsodyKeys.autoPause]: preset?.[ThReadAloudProsodyKeys.autoPause] ?? null
});

/**
 * Hook to apply prosody presets, and resolve their auto pause against the layout
 * Pausing after each spread only applies to fixed layout, it pauses after each sentence otherwise
 */
export const useProsodyPresets = () => {
  const { preferences } = useReadAloudPreferences();
  const { isLoaded, submitPreferences } = useReadAloudNavigator();

  const isFXL = useAppSelector(state => state.publication.isFXL);
  const prosody = useAppSelector(state => state.readAloudSettings.prosody);
  const autoPause = useAppSelector(state => state.readAloudSettings.autoPause);

  const dispatch = useAppDispatch();

  const ratePrefKey = getPreferenceKey(ThReadAloudKeys.rate, "readAloud");
  const pauseDurationPrefKey = getPreferenceKey(ThReadAloudKeys.pauseDuration, "readAloud");
  const autoPausePrefKey = getPreferenceKey(ThReadAloudKeys.autoPause, "readAloud");

  const prosodyPrefs = preferences.settings.prosody;
  const presets = prosodyPrefs?.presets ?? defaultReadAloudProsodyPresets;

  const preset = prosody?.preset ?? ThReadAloudProsodyPresetKeys.default;

  // Presets only apply when their component is displayed, like spacing presets
  const shouldApplyPresets = useMemo(() => {
    if (!preferences.settings.order.includes(ThReadAloudKeys.prosodyGroup)) return false;
    const groupKeys = [...(prosodyPrefs?.main ?? []), ...(prosodyPrefs?.subPanel ?? [])];
    return groupKeys.includes(ThReadAloudProsodyKeys.prosodyPresets);
  }, [preferences.settings.order, prosodyPrefs]);

  const hasCustomizableValues = useMemo(() => {
    const subPanel = prosodyPrefs?.subPanel ?? [];
    return subPanel.some((key) => key !== ThReadAloudProsodyKeys.prosodyPresets);
  }, [prosodyPrefs]);

  const presetKeys = useMemo(() => {
    return presets.order.filter((key) => key !== ThReadAloudProsodyPresetKeys.custom || hasCustomizableValues);
  }, [presets.order, hasCustomizableValues]);

  const getPresetValues = useCallback((presetKey: ThReadAloudProsodyPresetKeys): Required<ProsodyValues> => {
    if (presetKey === ThReadAloudProsodyPresetKeys.custom) {
      return toValues(prosody?.custom);
    }

    if (presetKey === ThReadAloudProsodyPresetKeys.default) {
      return toValues(undefined);
    }

    return toValues(presets.keys[presetKey as KeyedPresetKeys]);
  }, [presets.keys, prosody?.custom]);

  const resolveAutoPause = useCallback((value: ReadAloudAutoPause | null) => {
    if (value === ReadAloudAutoPause.spread && !isFXL) return ReadAloudAutoPause.utterance;
    // In fixed layout, each resource is a page
    if (value === ReadAloudAutoPause.resource && isFXL) return ReadAloudAutoPause.page;
    return value;
  }, [isFXL]);

  // There are no pages to pause at when scrolling
  const requiresPages = useCallback((presetKey: ThReadAloudProsodyPresetKeys) => {
    const value = resolveAutoPause(getPresetValues(presetKey)[ThReadAloudProsodyKeys.autoPause]);
    return value === ReadAloudAutoPause.page || value === ReadAloudAutoPause.spread;
  }, [getPresetValues, resolveAutoPause]);

  const applyPreset = useCallback(async (presetKey: ThReadAloudProsodyPresetKeys) => {
    const values = getPresetValues(presetKey);
    const effective = {
      ...values,
      [ThReadAloudProsodyKeys.autoPause]: resolveAutoPause(values[ThReadAloudProsodyKeys.autoPause])
    };

    await submitPreferences({
      [ratePrefKey]: effective[ThReadAloudProsodyKeys.rate],
      [pauseDurationPrefKey]: effective[ThReadAloudProsodyKeys.pauseDuration],
      [autoPausePrefKey]: effective[ThReadAloudProsodyKeys.autoPause]
    });
    dispatch(setReadAloudProsodyPreset({ preset: presetKey, values, effective }));
  }, [getPresetValues, resolveAutoPause, submitPreferences, ratePrefKey, pauseDurationPrefKey, autoPausePrefKey, dispatch]);

  // Resolves the auto pause again, as the layout changes with the publication
  const applyLayout = useCallback(async () => {
    if (!isLoaded || !shouldApplyPresets) return;

    const effective = resolveAutoPause(getPresetValues(preset)[ThReadAloudProsodyKeys.autoPause]);
    if (effective === null || effective === autoPause) return;

    await submitPreferences({ [autoPausePrefKey]: effective });
    dispatch(setReadAloudProsodyEffective({ [ThReadAloudProsodyKeys.autoPause]: effective }));
  }, [isLoaded, shouldApplyPresets, resolveAutoPause, getPresetValues, preset, autoPause, submitPreferences, autoPausePrefKey, dispatch]);

  return {
    preset,
    presetKeys,
    requiresPages,
    shouldApplyPresets,
    applyPreset,
    applyLayout
  };
};

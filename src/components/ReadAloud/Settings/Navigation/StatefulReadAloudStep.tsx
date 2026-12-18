"use client";

import { useCallback } from "react";

import { ReadAloudSettings } from "@readium/navigator";
import { ThReadAloudKeys } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulRadioGroup } from "../../../Settings/StatefulRadioGroup";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { useReadAloudMediaOverlay } from "../../Hooks/useReadAloudMediaOverlay";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudNextStep, setReadAloudPreviousStep } from "@/lib/readAloudSettingsReducer";

// Sets both directions at once, in place of previousStep and nextStep
export const StatefulReadAloudStep = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const nextStep = useAppSelector(state => state.readAloudSettings.nextStep);
  const dispatch = useAppDispatch();

  const readAloud = useNavigator().readAloud;
  // Media overlays move by their own fragments
  const { isActive: readsMediaOverlay } = useReadAloudMediaOverlay();

  const items = (readAloud?.preferencesEditor?.nextStep.supportedValues ?? []).map((value) => ({
    id: value,
    value,
    label: t(`_pendingThoriumLocales.reader.playback.preferences.readAloud.step.${ value }`)
  }));

  const previousStepPrefKey = getPreferenceKey(ThReadAloudKeys.previousStep, "readAloud");
  const nextStepPrefKey = getPreferenceKey(ThReadAloudKeys.nextStep, "readAloud");

  const updatePreference = useCallback(async (value: string) => {
    if (!readAloud) return;
    await readAloud.submitPreferences({
      [previousStepPrefKey]: value as ReadAloudSettings["previousStep"],
      [nextStepPrefKey]: value as ReadAloudSettings["nextStep"]
    });
    dispatch(setReadAloudPreviousStep(readAloud.getSetting(previousStepPrefKey)));
    dispatch(setReadAloudNextStep(readAloud.getSetting(nextStepPrefKey)));
  }, [previousStepPrefKey, nextStepPrefKey, readAloud, dispatch]);

  return (
    <StatefulRadioGroup
      standalone={ standalone }
      label={ t("_pendingThoriumLocales.reader.playback.preferences.readAloud.step.title") }
      orientation="horizontal"
      value={ nextStep ?? readAloud?.getSetting(nextStepPrefKey) ?? "" }
      onChange={ updatePreference }
      items={ items }
      isDisabled={ !readAloud || items.length === 0 || readsMediaOverlay }
    />
  );
};

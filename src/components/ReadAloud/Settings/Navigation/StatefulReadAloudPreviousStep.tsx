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
import { setReadAloudPreviousStep } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudPreviousStep = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const previousStep = useAppSelector(state => state.readAloudSettings.previousStep);
  const dispatch = useAppDispatch();

  const readAloud = useNavigator().readAloud;
  // Media overlays move by their own fragments
  const { isActive: readsMediaOverlay } = useReadAloudMediaOverlay();

  const items = (readAloud?.preferencesEditor?.previousStep.supportedValues ?? []).map((value) => ({
    id: value,
    value,
    label: t(`_pendingThoriumLocales.reader.playback.preferences.readAloud.step.${ value }`)
  }));

  const prefKey = getPreferenceKey(ThReadAloudKeys.previousStep, "readAloud");

  const updatePreference = useCallback(async (value: string) => {
    if (!readAloud) return;
    await readAloud.submitPreferences({ [prefKey]: value as ReadAloudSettings["previousStep"] });
    dispatch(setReadAloudPreviousStep(readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  return (
    <StatefulRadioGroup
      standalone={ standalone }
      label={ t("_pendingThoriumLocales.reader.playback.preferences.readAloud.previousStep.title") }
      orientation="horizontal"
      value={ previousStep ?? readAloud?.getSetting(prefKey) ?? "" }
      onChange={ updatePreference }
      items={ items }
      isDisabled={ !readAloud || items.length === 0 || readsMediaOverlay }
    />
  );
};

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
import { setReadAloudNextStep } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudNextStep = ({ standalone = true }: StatefulSettingsItemProps) => {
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

  const prefKey = getPreferenceKey(ThReadAloudKeys.nextStep, "readAloud");

  const updatePreference = useCallback(async (value: string) => {
    if (!readAloud) return;
    await readAloud.submitPreferences({ [prefKey]: value as ReadAloudSettings["nextStep"] });
    dispatch(setReadAloudNextStep(readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  return (
    <StatefulRadioGroup
      standalone={ standalone }
      label={ t("_pendingThoriumLocales.reader.playback.preferences.readAloud.nextStep.title") }
      orientation="horizontal"
      value={ nextStep ?? readAloud?.getSetting(prefKey) ?? "" }
      onChange={ updatePreference }
      items={ items }
      isDisabled={ !readAloud || items.length === 0 || readsMediaOverlay }
    />
  );
};

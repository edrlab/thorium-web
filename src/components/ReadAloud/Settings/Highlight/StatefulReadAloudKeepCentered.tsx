"use client";

import { useCallback } from "react";

import { ThReadAloudKeys } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulSwitch } from "../../../Settings/StatefulSwitch";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudKeepCentered } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudKeepCentered = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const keepCentered = useAppSelector(state => state.readAloudSettings.keepCentered);
  const isFXL = useAppSelector(state => state.publication.isFXL);
  const dispatch = useAppDispatch();

  const readAloud = useNavigator().readAloud;

  const prefKey = getPreferenceKey(ThReadAloudKeys.keepCentered, "readAloud");

  const updatePreference = useCallback(async (value: boolean) => {
    if (!readAloud) return;
    await readAloud.submitPreferences({ [prefKey]: value });
    dispatch(setReadAloudKeepCentered(readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  if (isFXL) {
    return null;
  }

  return(
    <>
    <StatefulSwitch
      standalone={ standalone }
      heading={ t("reader.playback.preferences.readAloud.keepCentered.title") }
      label={ t("reader.playback.preferences.readAloud.keepCentered.label") }
      onChange={ async (isSelected: boolean) => await updatePreference(isSelected) }
      isSelected={ keepCentered ?? readAloud?.getSetting(prefKey) ?? false }
      isDisabled={ !readAloud }
    />
    </>
  )
}

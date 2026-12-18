"use client";

import { useCallback } from "react";

import { StatefulSwitch } from "../../Settings/StatefulSwitch";

import { useI18n } from "@/i18n/useI18n";

import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { setAutoPlay } from "@/lib/audioSettingsReducer";

export interface StatefulAudioAutoPlayProps {
  standalone?: boolean;
}

export const StatefulAudioAutoPlay = ({
  standalone = true
}: StatefulAudioAutoPlayProps) => {
  const { t } = useI18n();

  const autoPlay = useAppSelector(state => state.audioSettings.autoPlay);
  const dispatch = useAppDispatch();

  // The player turns it into where the navigator pauses
  const updatePreference = useCallback((isSelected: boolean) => {
    dispatch(setAutoPlay(isSelected));
  }, [dispatch]);

  return (
    <StatefulSwitch
      standalone={ standalone }
      heading={ t("reader.playback.preferences.autoPlay.title") }
      label={ t("reader.playback.preferences.autoPlay.label") }
      isSelected={ autoPlay }
      onChange={ updatePreference }
    />
  );
};

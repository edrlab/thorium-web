"use client";

import { useCallback } from "react";

import { ReadiumSpeechVoice } from "@readium/navigator";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulReadAloudLanguageVoice } from "./StatefulReadAloudLanguageVoice";

import { useI18n } from "@/i18n/useI18n";
import { getVoiceControls, mediaOverlayControls } from "../../helpers/getVoiceControls";
import { useReadAloudLanguage } from "../../Hooks/useReadAloudLanguage";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudVoiceControls } from "@/lib/readAloudPlayerReducer";

export const StatefulReadAloudVoice = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const language = useReadAloudLanguage();
  const dispatch = useAppDispatch();

  // The highlights offered follow the publication's voice only
  const updateVoiceControls = useCallback((voice: ReadiumSpeechVoice | null) => {
    dispatch(setReadAloudVoiceControls(voice ? getVoiceControls(voice) : mediaOverlayControls));
  }, [dispatch]);

  return (
    <StatefulReadAloudLanguageVoice
      standalone={ standalone }
      language={ language }
      label={ t("reader.playback.preferences.readAloud.voice.title") }
      onChange={ updateVoiceControls }
    />
  )
}

"use client";

import { useCallback } from "react";

import { ReadiumSpeechVoice } from "@readium/navigator";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulReadAlongLanguageVoice } from "./StatefulReadAlongLanguageVoice";

import { useI18n } from "@/i18n/useI18n";
import { getVoiceControls, mediaOverlayControls } from "../../helpers/getVoiceControls";
import { useReadAlongLanguage } from "../../Hooks/useReadAlongLanguage";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAlongVoiceControls } from "@/lib/readAlongPlayerReducer";

export const StatefulReadAlongVoice = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const language = useReadAlongLanguage();
  const dispatch = useAppDispatch();

  // The highlights offered follow the publication's voice only
  const updateVoiceControls = useCallback((voice: ReadiumSpeechVoice | null) => {
    dispatch(setReadAlongVoiceControls(voice ? getVoiceControls(voice) : mediaOverlayControls));
  }, [dispatch]);

  return (
    <StatefulReadAlongLanguageVoice
      standalone={ standalone }
      language={ language }
      label={ t("reader.playback.preferences.readAloud.voice.title") }
      onChange={ updateVoiceControls }
    />
  )
}

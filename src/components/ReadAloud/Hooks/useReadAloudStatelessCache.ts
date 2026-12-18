"use client";

import { useRef } from "react";

import { ReadAloudSettings } from "@readium/navigator";
import { ReadAloudSettingsObject, useReadAloudSettingsCache } from "@/core/Hooks/ReadAloud/useReadAloudSettingsCache";
import { ReadAloudVoiceControls } from "@/lib/readAloudPlayerReducer";

export interface ReadAloudStatelessCache {
  settings: ReadAloudSettingsObject;
  voiceControls: ReadAloudVoiceControls;
  publicationLanguage: string | undefined;
  sleepTimerOnTrackEnd: boolean;
  sleepTimerOnFragmentEnd: boolean;
}

export const useReadAloudStatelessCache = (
  format: ReadAloudSettings["format"] | null,
  interruptions: ReadAloudSettings["interruptions"] | null,
  keepCentered: boolean | null,
  verbosity: ReadAloudSettings["verbosity"] | null,
  language: ReadAloudSettings["language"] | null,
  segmentation: ReadAloudSettings["segmentation"] | null,
  pauseDuration: number | null,
  autoPause: ReadAloudSettings["autoPause"] | null,
  previousStep: ReadAloudSettings["previousStep"] | null,
  nextStep: ReadAloudSettings["nextStep"] | null,
  rate: number | null,
  pitch: number | null,
  volume: number | null,
  utteranceStyle: ReadAloudSettings["utteranceStyle"] | null,
  wordStyle: ReadAloudSettings["wordStyle"] | null,
  voice: ReadAloudSettings["voice"] | null,
  languageOverride: string | null,
  mediaOverlay: boolean | null,
  classNames: boolean | null,
  enableMediaSession: boolean | null,
  voiceControls: ReadAloudVoiceControls,
  publicationLanguage: string | undefined,
  sleepTimerOnTrackEnd: boolean,
  sleepTimerOnFragmentEnd: boolean
) => {
  const settingsCache = useReadAloudSettingsCache(
    format,
    interruptions,
    keepCentered,
    verbosity,
    language,
    segmentation,
    pauseDuration,
    autoPause,
    previousStep,
    nextStep,
    rate,
    pitch,
    volume,
    utteranceStyle,
    wordStyle,
    voice,
    languageOverride,
    mediaOverlay,
    classNames,
    enableMediaSession
  );

  const cache = useRef<ReadAloudStatelessCache>({
    settings: settingsCache.current.settings,
    voiceControls,
    publicationLanguage,
    sleepTimerOnTrackEnd,
    sleepTimerOnFragmentEnd
  });

  // Update cache synchronously on every render to ensure fresh values
  cache.current.settings = settingsCache.current.settings;
  cache.current.voiceControls = voiceControls;
  cache.current.publicationLanguage = publicationLanguage;
  cache.current.sleepTimerOnTrackEnd = sleepTimerOnTrackEnd;
  cache.current.sleepTimerOnFragmentEnd = sleepTimerOnFragmentEnd;

  return cache;
};

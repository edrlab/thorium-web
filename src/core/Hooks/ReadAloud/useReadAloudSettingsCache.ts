"use client";

import { useRef, useMemo } from "react";

import { ReadAloudSettings } from "@readium/navigator";

export interface ReadAloudSettingsObject {
  format: ReadAloudSettings["format"] | null;
  interruptions: ReadAloudSettings["interruptions"] | null;
  keepCentered: boolean | null;
  verbosity: ReadAloudSettings["verbosity"] | null;
  language: ReadAloudSettings["language"] | null;
  segmentation: ReadAloudSettings["segmentation"] | null;
  pauseDuration: number | null;
  autoPause: ReadAloudSettings["autoPause"] | null;
  previousStep: ReadAloudSettings["previousStep"] | null;
  nextStep: ReadAloudSettings["nextStep"] | null;
  rate: number | null;
  pitch: number | null;
  volume: number | null;
  utteranceStyle: ReadAloudSettings["utteranceStyle"] | null;
  wordStyle: ReadAloudSettings["wordStyle"] | null;
  voice: ReadAloudSettings["voice"] | null;
  primaryLanguageOverride: string | null;
  mediaOverlay: boolean | null;
  classNames: boolean | null;
  enableMediaSession: boolean | null;
}

export interface ReadAloudSettingsCache {
  settings: ReadAloudSettingsObject;
}

export const useReadAloudSettingsCache = (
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
  enableMediaSession: boolean | null
) => {
  const cache = useRef<ReadAloudSettingsCache>({
    settings: {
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
      primaryLanguageOverride: languageOverride,
      mediaOverlay,
      classNames,
      enableMediaSession,
    },
  });

  const memoizedCache = useMemo(() => ({
    settings: {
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
      primaryLanguageOverride: languageOverride,
      mediaOverlay,
      classNames,
      enableMediaSession,
    },
  }), [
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
    enableMediaSession,
  ]);

  cache.current = memoizedCache;

  return cache;
};

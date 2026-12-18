"use client";

import { useMemo } from "react";

import { ThAudioPreferences } from "@/preferences/audioPreferences";
import { ThAudioKeys } from "@/preferences/models/audio";
import { AudioSettings } from "@/core/Hooks/Audio/useAudioSettingsCache";
import { getPlaybackAutoPause } from "../../Playback/helpers/getPlaybackAutoPause";

interface UseAudioPreferencesConfigProps {
  settings: AudioSettings;
  preferences: ThAudioPreferences;
  sleepOnFragmentEnd: boolean;
  sleepOnTrackEnd: boolean;
}

export const useAudioPreferencesConfig = ({
  settings,
  preferences,
  sleepOnFragmentEnd,
  sleepOnTrackEnd,
}: UseAudioPreferencesConfigProps) => {
  const audioPreferences = useMemo(() => {
    const isSkipIntervalMode = ThAudioKeys.skipInterval in preferences.settings.keys;
    return {
      volume: settings.volume,
      playbackRate: settings.playbackRate,
      preservePitch: settings.preservePitch,
      skipBackwardInterval: isSkipIntervalMode ? settings.skipInterval : settings.skipBackwardInterval,
      skipForwardInterval: isSkipIntervalMode ? settings.skipInterval : settings.skipForwardInterval,
      pollInterval: settings.pollInterval,
      autoPause: getPlaybackAutoPause({
        autoPlay: settings.autoPlay,
        nextAffordance: preferences.affordances.next,
        sleepOnFragmentEnd,
        sleepOnTrackEnd
      }),
      enableMediaSession: settings.enableMediaSession,
    };
  }, [settings, preferences.settings.keys, preferences.affordances.next, sleepOnFragmentEnd, sleepOnTrackEnd]);

  const audioDefaults = useMemo(() => {
    return {
      volume: 1.0,
      playbackRate: 1.0,
      preservePitch: true,
      skipBackwardInterval: 10,
      skipForwardInterval: 10,
      pollInterval: 1000,
      enableMediaSession: true,
    };
  }, []);

  return { audioPreferences, audioDefaults };
};

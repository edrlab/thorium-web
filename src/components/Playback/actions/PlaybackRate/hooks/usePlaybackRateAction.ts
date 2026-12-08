"use client";

import { useCallback, useContext } from "react";

import { ThAudioActionKeys, ThAudioKeys, ThReadAloudActionKeys, ThReadAloudKeys, defaultReadAloudRate } from "@/preferences/models";
import { ThAudioPreferencesContext } from "@/preferences/ThAudioPreferencesContext";
import { ThPreferencesContext } from "@/preferences/ThPreferencesContext";
import { getPreferenceKey } from "../../../../Settings/helpers/settingsKeyMapping";

import { useNavigator } from "@/core/Navigator";
import { useEffectiveRange } from "../../../../Settings/hooks/useEffectiveRange";
import { usePlaybackStatus } from "../../../hooks/usePlaybackStatus";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setPlaybackRate } from "@/lib/audioSettingsReducer";
import { setReadAloudRate } from "@/lib/readAloudSettingsReducer";

// Read aloud has no audio preferences provider, the reader's one holds its preferences instead
export const usePlaybackRateAction = () => {
  const audioContext = useContext(ThAudioPreferencesContext);
  const readerContext = useContext(ThPreferencesContext);
  const isAudio = useAppSelector(state => state.reader.profile === "audio");

  const navigator = useNavigator();
  const readAloud = navigator.readAloud;
  const dispatch = useAppDispatch();

  const { isLoading } = usePlaybackStatus();
  const storedRate = useAppSelector(state => isAudio ? state.audioSettings.playbackRate : state.readAloudSettings.rate);
  const voiceSupportsRate = useAppSelector(state => state.readAloudPlayer.voiceControls.speed);

  const actionKey = isAudio ? ThAudioActionKeys.playbackRate : ThReadAloudActionKeys.rate;

  const config = isAudio && audioContext
    ? audioContext.preferences.settings.keys[ThAudioKeys.playbackRate]
    : readerContext?.preferences.readAloud?.settings.keys[ThReadAloudKeys.rate] ?? defaultReadAloudRate;

  const supportedRange = isAudio
    ? navigator.media.preferencesEditor?.playbackRate?.supportedRange
    : readAloud?.preferencesEditor?.rate?.supportedRange;
  const { range, presets } = useEffectiveRange(config.range, supportedRange, config.presets);

  const audioPrefKey = getPreferenceKey(ThAudioKeys.playbackRate, "audio");
  const readAloudPrefKey = getPreferenceKey(ThReadAloudKeys.rate, "readAloud");

  const playbackRate = storedRate ?? readAloud?.getSetting(readAloudPrefKey) ?? 1;
  const isDisabled = isAudio ? isLoading : !readAloud || isLoading || !voiceSupportsRate;

  const updatePlaybackRate = useCallback(async (value: number) => {
    if (isAudio) {
      const { submitPreferences, getSetting } = navigator.media;
      await submitPreferences({ [audioPrefKey]: value });
      dispatch(setPlaybackRate(getSetting(audioPrefKey)));
    } else if (readAloud) {
      await readAloud.submitPreferences({ [readAloudPrefKey]: value });
      dispatch(setReadAloudRate(readAloud.getSetting(readAloudPrefKey)));
    }
  }, [isAudio, navigator, readAloud, audioPrefKey, readAloudPrefKey, dispatch]);

  return { actionKey, config, range, presets, playbackRate, isDisabled, updatePlaybackRate };
};

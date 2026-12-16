"use client";

import { useCallback, useContext } from "react";

import { ThAudioActionKeys, ThAudioKeys, ThReadAloudActionKeys, ThReadAloudKeys, defaultReadAloudVolume } from "@/preferences/models";
import { ThAudioPreferencesContext } from "@/preferences/ThAudioPreferencesContext";
import { ThReadAloudPreferencesContext } from "@/preferences/ThReadAloudPreferencesContext";
import { getPreferenceKey } from "../../../../Settings/helpers/settingsKeyMapping";

import { useNavigator } from "@/core/Navigator";
import { useEffectiveRange } from "../../../../Settings/hooks/useEffectiveRange";
import { usePlaybackStatus } from "../../../hooks/usePlaybackStatus";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setVolume } from "@/lib/audioSettingsReducer";
import { setReadAloudVolume } from "@/lib/readAloudSettingsReducer";

export const useVolumeAction = () => {
  const audioContext = useContext(ThAudioPreferencesContext);
  const readAloudContext = useContext(ThReadAloudPreferencesContext);
  const isAudio = useAppSelector(state => state.reader.profile === "audio");

  const navigator = useNavigator();
  const readAloud = navigator.readAloud;
  const dispatch = useAppDispatch();

  const { isLoading } = usePlaybackStatus();
  const storedVolume = useAppSelector(state => isAudio ? state.audioSettings.volume : state.readAloudSettings.volume);

  const actionKey = isAudio ? ThAudioActionKeys.volume : ThReadAloudActionKeys.volume;

  const config = isAudio && audioContext
    ? audioContext.preferences.settings.keys[ThAudioKeys.volume]
    : readAloudContext?.preferences.settings.keys[ThReadAloudKeys.volume] ?? defaultReadAloudVolume;

  const preferencesEditor = isAudio ? navigator.media.preferencesEditor : readAloud?.preferencesEditor;
  const { range } = useEffectiveRange(config.range, preferencesEditor?.volume?.supportedRange);

  const audioPrefKey = getPreferenceKey(ThAudioKeys.volume, "audio");
  const readAloudPrefKey = getPreferenceKey(ThReadAloudKeys.volume, "readAloud");

  const volume = storedVolume ?? readAloud?.getSetting(readAloudPrefKey) ?? 1;
  const isDisabled = isAudio ? isLoading : !readAloud || isLoading;

  const updateVolume = useCallback(async (value: number) => {
    if (isAudio) {
      const { submitPreferences, getSetting } = navigator.media;
      await submitPreferences({ [audioPrefKey]: value });
      dispatch(setVolume(getSetting(audioPrefKey)));
    } else if (readAloud) {
      await readAloud.submitPreferences({ [readAloudPrefKey]: value });
      dispatch(setReadAloudVolume(readAloud.getSetting(readAloudPrefKey)));
    }
  }, [isAudio, navigator, readAloud, audioPrefKey, readAloudPrefKey, dispatch]);

  return { actionKey, config, range, volume, isDisabled, updateVolume };
};

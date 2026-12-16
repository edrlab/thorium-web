"use client";

import { useCallback, useContext } from "react";

import { ThAudioActionKeys, ThAudioKeys, ThReadAloudActionKeys, ThReadAloudKeys, ThSettingsTimerPref, ThSettingsTimerVariant, defaultReadAloudSleepTimer } from "@/preferences/models";
import { ThAudioPreferencesContext } from "@/preferences/ThAudioPreferencesContext";
import { ThReadAloudPreferencesContext } from "@/preferences/ThReadAloudPreferencesContext";

import { useReadAloudNavigator } from "@/core/Hooks/ReadAloud/useReadAloudNavigator";
import { usePlaybackStatus } from "../../../hooks/usePlaybackStatus";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setSleepTimerDuration, setSleepTimerOnFragmentEnd, setSleepTimerOnTrackEnd, setSleepTimerRemainingSeconds } from "@/lib/playerReducer";
import { setReadAloudSleepTimer } from "@/lib/readAloudPlayerReducer";

// Its sleep timer has no end of track or fragment, so those stay false and their presets are dropped.
export const useSleepTimerAction = () => {
  const audioContext = useContext(ThAudioPreferencesContext);
  const readAloudContext = useContext(ThReadAloudPreferencesContext);
  const isAudio = useAppSelector(state => state.reader.profile === "audio");

  const { isLoaded: isReadAloudLoaded } = useReadAloudNavigator();
  const dispatch = useAppDispatch();

  const { isPlaying, isLoading } = usePlaybackStatus();
  const remainingSeconds = useAppSelector(state => isAudio
    ? state.player.sleepTimer.remainingSeconds
    : state.readAloudPlayer.sleepTimer.remainingSeconds
  );
  const duration = useAppSelector(state => isAudio
    ? state.player.sleepTimer.duration
    : state.readAloudPlayer.sleepTimer.duration
  );
  const onTrackEnd = useAppSelector(state => isAudio && state.player.sleepTimer.onTrackEnd);
  const onFragmentEnd = useAppSelector(state => isAudio && state.player.sleepTimer.onFragmentEnd);

  const actionKey = isAudio ? ThAudioActionKeys.sleepTimer : ThReadAloudActionKeys.sleepTimer;

  const profileConfig: ThSettingsTimerPref = isAudio && audioContext
    ? audioContext.preferences.settings.keys[ThAudioKeys.sleepTimer]
    : readAloudContext?.preferences.settings.keys[ThReadAloudKeys.sleepTimer] ?? defaultReadAloudSleepTimer;

  const config: ThSettingsTimerPref = !isAudio && profileConfig.variant === ThSettingsTimerVariant.presetList
    ? { ...profileConfig, presets: profileConfig.presets.filter(preset => typeof preset === "number") }
    : profileConfig;

  const isDisabled = isAudio ? isLoading : !isReadAloudLoaded || isLoading;

  const setRemainingSeconds = useCallback((seconds: number | null) => {
    if (isAudio) {
      dispatch(setSleepTimerRemainingSeconds(seconds));
    } else {
      dispatch(setReadAloudSleepTimer({ remainingSeconds: seconds }));
    }
  }, [isAudio, dispatch]);

  const setDuration = useCallback((seconds: number | null) => {
    if (isAudio) {
      dispatch(setSleepTimerDuration(seconds));
    } else {
      dispatch(setReadAloudSleepTimer({ duration: seconds }));
    }
  }, [isAudio, dispatch]);

  const setOnTrackEnd = useCallback((value: boolean) => {
    if (isAudio) dispatch(setSleepTimerOnTrackEnd(value));
  }, [isAudio, dispatch]);

  const setOnFragmentEnd = useCallback((value: boolean) => {
    if (isAudio) dispatch(setSleepTimerOnFragmentEnd(value));
  }, [isAudio, dispatch]);

  return {
    actionKey,
    config,
    remainingSeconds,
    duration,
    onTrackEnd,
    onFragmentEnd,
    isPlaying,
    isDisabled,
    setRemainingSeconds,
    setDuration,
    setOnTrackEnd,
    setOnFragmentEnd
  };
};

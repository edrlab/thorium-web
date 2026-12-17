"use client";

import { useCallback, useContext } from "react";

import { ThAudioActionKeys, ThReadAloudActionKeys } from "@/preferences/models";
import { ThAudioPreferencesContext } from "@/preferences/ThAudioPreferencesContext";

import { useNavigator } from "@/core/Navigator";
import { useActionsPreferences } from "@/preferences/hooks/useActionsPreferences";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setRemotePlaybackState } from "@/lib/playerReducer";
import { setReadAloudRemotePlaybackState } from "@/lib/readAloudPlayerReducer";

export const useRemotePlaybackAction = () => {
  const audioContext = useContext(ThAudioPreferencesContext);
  const isAudio = useAppSelector(state => state.reader.profile === "audio");

  const navigator = useNavigator();
  const dispatch = useAppDispatch();
  const { actionsKeys } = useActionsPreferences();

  const remotePlaybackState = useAppSelector(state => isAudio ? state.player.remotePlaybackState : state.readAloudPlayer.remotePlaybackState);

  const actionKey = isAudio ? ThAudioActionKeys.remotePlayback : ThReadAloudActionKeys.remotePlayback;
  const token = actionsKeys[actionKey];

  // Read aloud only has a media element with media overlays
  const remotePlayback = isAudio ? navigator.media.remotePlayback : navigator.readAloud?.remotePlayback;
  const isProtected = isAudio && !!audioContext?.preferences.contentProtection?.disableRemotePlayback;

  const setError = useCallback(() => {
    dispatch(isAudio ? setRemotePlaybackState("error") : setReadAloudRemotePlaybackState("error"));
  }, [isAudio, dispatch]);

  return { actionKey, token, remotePlayback, remotePlaybackState, isProtected, setError };
};

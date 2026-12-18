"use client";

import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setAutoPlay } from "@/lib/audioSettingsReducer";
import { setReadAloudAutoPlay } from "@/lib/readAloudSettingsReducer";

// The player turns it into where the navigator pauses
export const useAutoPlaySetting = () => {
  const isAudio = useAppSelector(state => state.reader.profile === "audio");
  const autoPlay = useAppSelector(state => isAudio ? state.audioSettings.autoPlay : state.readAloudSettings.autoPlay);
  const dispatch = useAppDispatch();

  const setValue = useCallback((isSelected: boolean) => {
    dispatch(isAudio ? setAutoPlay(isSelected) : setReadAloudAutoPlay(isSelected));
  }, [isAudio, dispatch]);

  return { autoPlay, setAutoPlay: setValue };
};

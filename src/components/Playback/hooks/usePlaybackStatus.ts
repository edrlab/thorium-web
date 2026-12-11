"use client";

import { useAppSelector } from "@/lib/hooks";

export const usePlaybackStatus = () => {
  const isAudio = useAppSelector(state => state.reader.profile === "audio");

  const isPlaying = useAppSelector(state => isAudio
    ? state.player.status === "playing"
    : state.readAloudPlayer.status === "playing"
  );

  const isLoading = useAppSelector(state => isAudio
    ? !state.player.isTrackReady || state.player.isStalled
    : state.readAloudPlayer.status === "loading" || state.readAloudPlayer.isWaiting
  );

  return { isPlaying, isLoading };
};

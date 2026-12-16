"use client";

import { useCallback } from "react";

import { Link } from "@readium/shared";
import { ThAudioActionKeys, ThReadAloudActionKeys } from "@/preferences/models";

import { useNavigator } from "@/core/Navigator";
import { usePlaybackStatus } from "../../../hooks/usePlaybackStatus";

import { useAppSelector } from "@/lib/hooks";

export const usePlaybackTocAction = () => {
  const isAudio = useAppSelector(state => state.reader.profile === "audio");

  const navigator = useNavigator();
  const readAloud = navigator.readAloud;

  const { isLoading } = usePlaybackStatus();

  const actionKey = isAudio ? ThAudioActionKeys.toc : ThReadAloudActionKeys.toc;
  const isDisabled = isAudio ? isLoading : !readAloud || isLoading;

  // Read aloud can only be moved by reading from there
  const goToEntry = useCallback((href: string, cb: () => void) => {
    const link = new Link({ href });
    if (isAudio) {
      navigator.unified.goLink(link, true, cb);
    } else if (readAloud) {
      readAloud.play(link.locator).then(cb);
    }
  }, [isAudio, navigator, readAloud]);

  return { actionKey, isDisabled, goToEntry };
};

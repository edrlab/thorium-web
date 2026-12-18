"use client";

import { useContext, useEffect, useRef } from "react";

import { ThReadAloudStandaloneContext } from "@/preferences/ThReadAloudStandaloneContext";

// Play/pause is disabled while loading, so focus waits for it, but only once per mount
export const usePlayPauseFocus = (isDisabled: boolean) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  // Standalone is the page itself, like the audio player. Without user input yet,
  // the player was restored on load rather than turned on. Focus stays where it is in both
  const isStandalone = useContext(ThReadAloudStandaloneContext);
  const isPending = useRef(!isStandalone && (typeof navigator === "undefined" || (navigator.userActivation?.hasBeenActive ?? true)));

  useEffect(() => {
    if (!isPending.current || isDisabled || !ref.current) return;
    isPending.current = false;
    ref.current.focus({ preventScroll: true });
  }, [isDisabled]);

  return ref;
};

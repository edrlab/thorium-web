"use client";

import { useAppSelector } from "@/lib/hooks";
import { ReadAloudVerbosityKey } from "@/lib/readAloudSettingsReducer";

// Stored per format, like the reading theme
export const useReadAloudVerbosity = () => {
  const profile = useAppSelector(state => state.reader.profile);
  const isFXL = useAppSelector(state => state.publication.isFXL);
  const verbosityObject = useAppSelector(state => state.readAloudSettings.verbosity);

  const verbosityKey: ReadAloudVerbosityKey = profile === "divina"
    ? "divina"
    : profile === "epub" && isFXL ? "fxl" : "reflow";

  // Persisted before verbosity was stored per format
  const verbosity = typeof verbosityObject === "object" ? (verbosityObject?.[verbosityKey] ?? null) : null;

  return { verbosityKey, verbosity };
};

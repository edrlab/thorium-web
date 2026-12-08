"use client";

import { useAppSelector } from "@/lib/hooks";

// The publication's language, as corrected by the language override
export const useReadAloudLanguage = () => {
  const languageOverride = useAppSelector(state => state.readAloudSettings.languageOverride);
  const metadataLanguage = useAppSelector(state => state.readAloudPlayer.metadata?.language);

  return languageOverride ?? metadataLanguage;
};

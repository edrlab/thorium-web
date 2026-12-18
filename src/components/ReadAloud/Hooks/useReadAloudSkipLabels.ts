"use client";

import { useReadAloudMediaOverlay } from "./useReadAloudMediaOverlay";
import { useI18n } from "@/i18n/useI18n";

import { useAppSelector } from "@/lib/hooks";

// Media overlays move by their own fragments, whatever the steps
export const useReadAloudSkipLabels = () => {
  const { t } = useI18n();
  const { isActive: readsMediaOverlay } = useReadAloudMediaOverlay();
  const previousStep = useAppSelector(state => state.readAloudSettings.previousStep);
  const nextStep = useAppSelector(state => state.readAloudSettings.nextStep);

  return {
    skipBackward: !readsMediaOverlay && previousStep === "block"
      ? t("_pendingThoriumLocales.reader.actions.goToPreviousParagraph.descriptive")
      : t("reader.actions.goToPreviousSentence.descriptive"),
    skipForward: !readsMediaOverlay && nextStep === "block"
      ? t("_pendingThoriumLocales.reader.actions.goToNextParagraph.descriptive")
      : t("reader.actions.goToNextSentence.descriptive")
  };
};

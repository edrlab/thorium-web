"use client";

import { defaultReadAloudHighlightPresets, ThReadAloudHighlightPresetKeys } from "@/preferences/models";
import { readAloudDefaults } from "../helpers/readAloudDefaults";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";

import { useAppSelector } from "@/lib/hooks";

// Whether the publication's media overlays can be read, and are read in place of speech
// Their class names are offered by the authored highlight preset, for fixed layout only
export const useReadAloudMediaOverlay = () => {
  const { preferences } = useReadAloudPreferences();
  const profile = useAppSelector(state => state.reader.profile);
  const isFXL = useAppSelector(state => state.publication.isFXL);
  const isAvailable = useAppSelector(state => state.publication.hasMediaOverlays);
  const hasActiveClass = useAppSelector(state => state.publication.hasMediaOverlayActiveClass);
  const mediaOverlay = useAppSelector(state => state.readAloudSettings.mediaOverlay);
  const classNames = useAppSelector(state => state.readAloudSettings.classNames);

  const presetsOrder = preferences.settings.highlight?.presets?.order ?? defaultReadAloudHighlightPresets.order;
  const hasClassNames = isAvailable && hasActiveClass && profile === "epub" && isFXL
    && presetsOrder.includes(ThReadAloudHighlightPresetKeys.authored);

  return {
    isAvailable,
    isActive: isAvailable && (mediaOverlay ?? readAloudDefaults.mediaOverlay ?? false),
    hasClassNames,
    // Picked by default, until another preset is in this publication
    classNames: hasClassNames && (classNames ?? true)
  };
};

"use client";

import { defaultReadAlongHighlightPresets, ThReadAlongHighlightPresetKeys } from "@/preferences/models";
import { readAlongDefaults } from "../helpers/readAlongDefaults";

import { usePreferences } from "@/preferences/hooks/usePreferences";

import { useAppSelector } from "@/lib/hooks";

// Whether the publication's media overlays can be read, and are read in place of speech
// Their class names are offered by the authored highlight preset, for fixed layout only
export const useReadAlongMediaOverlay = () => {
  const { preferences } = usePreferences();
  const profile = useAppSelector(state => state.reader.profile);
  const isFXL = useAppSelector(state => state.publication.isFXL);
  const isAvailable = useAppSelector(state => state.publication.hasMediaOverlays);
  const hasActiveClass = useAppSelector(state => state.publication.hasMediaOverlayActiveClass);
  const mediaOverlay = useAppSelector(state => state.readAlongSettings.mediaOverlay);
  const classNames = useAppSelector(state => state.readAlongSettings.classNames);

  const presetsOrder = preferences.readAlong.settings.highlight?.presets?.order ?? defaultReadAlongHighlightPresets.order;
  const hasClassNames = isAvailable && hasActiveClass && profile === "epub" && isFXL
    && presetsOrder.includes(ThReadAlongHighlightPresetKeys.authored);

  return {
    isAvailable,
    isActive: isAvailable && (mediaOverlay ?? readAlongDefaults.mediaOverlay ?? false),
    hasClassNames,
    // Picked by default, until another preset is in this publication
    classNames: hasClassNames && (classNames ?? true)
  };
};

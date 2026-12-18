"use client";

import { StatefulActionContainerProps } from "../../../Actions/models/actions";

import { StatefulReadAloudSettingsPanel } from "./StatefulReadAloudSettingsContainer";

import { useI18n } from "@/i18n/useI18n";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";

// Titled as the audio player's settings
export const StatefulReadAloudStandaloneSettingsContainer = (props: StatefulActionContainerProps) => {
  const { t } = useI18n();
  const { preferences } = useReadAloudPreferences();

  return <StatefulReadAloudSettingsPanel { ...props } order={ preferences.standalone.settings.order } heading={ t("reader.playback.preferences.audio.title") } />;
};

"use client";

import { StatefulActionContainerProps } from "../../../Actions/models/actions";

import { StatefulReadAloudSettingsPanel } from "./StatefulReadAloudSettingsContainer";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";

export const StatefulReadAloudStandaloneSettingsContainer = (props: StatefulActionContainerProps) => {
  const { preferences } = useReadAloudPreferences();

  return <StatefulReadAloudSettingsPanel { ...props } order={ preferences.standalone.settings.order } />;
};

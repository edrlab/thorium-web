"use client";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulAutoPlay } from "../../../Playback/settings/AutoPlay/StatefulAutoPlay";

// The standalone player's, as the audio player's
export const StatefulReadAloudAutoPlay = (props: StatefulSettingsItemProps) => {
  return <StatefulAutoPlay { ...props } />;
};

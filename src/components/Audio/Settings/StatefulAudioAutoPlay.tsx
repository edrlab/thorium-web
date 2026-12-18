"use client";

import { StatefulAutoPlay } from "../../Playback/settings/AutoPlay/StatefulAutoPlay";

export interface StatefulAudioAutoPlayProps {
  standalone?: boolean;
}

export const StatefulAudioAutoPlay = (props: StatefulAudioAutoPlayProps) => {
  return <StatefulAutoPlay { ...props } />;
};

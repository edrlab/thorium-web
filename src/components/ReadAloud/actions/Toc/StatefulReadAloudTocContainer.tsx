"use client";

import { StatefulActionContainerProps } from "../../../Actions/models/actions";
import { StatefulPlaybackTocContainer } from "../../../Playback/actions/Toc/StatefulPlaybackTocContainer";

export const StatefulReadAloudTocContainer = (props: StatefulActionContainerProps) => {
  return <StatefulPlaybackTocContainer { ...props } />;
};

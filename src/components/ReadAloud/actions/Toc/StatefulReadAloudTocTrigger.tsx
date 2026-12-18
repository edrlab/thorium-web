"use client";

import readAloudTocStyles from "./assets/styles/thorium-web.readAloudToc.module.css";

import { StatefulActionTriggerProps } from "../../../Actions/models/actions";
import { StatefulPlaybackTocTrigger } from "../../../Playback/actions/Toc/StatefulPlaybackTocTrigger";

export const StatefulReadAloudTocTrigger = (props: StatefulActionTriggerProps) => {
  return (
    <StatefulPlaybackTocTrigger
      { ...props }
      className={ readAloudTocStyles.button }
    />
  );
};

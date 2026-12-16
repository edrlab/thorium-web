"use client";

import audioTocStyles from "./assets/styles/thorium-web.audioToc.module.css";

import { StatefulActionTriggerProps } from "../../../Actions/models/actions";
import { StatefulPlaybackTocTrigger } from "../../../Playback/actions/Toc/StatefulPlaybackTocTrigger";

export const StatefulAudioTocTrigger = (props: StatefulActionTriggerProps) => {
  return (
    <StatefulPlaybackTocTrigger
      { ...props }
      className={ audioTocStyles.button }
    />
  );
};

"use client";

import volumeStyles from "./assets/styles/thorium-web.readAloudVolume.module.css";

import { StatefulActionTriggerProps } from "../../../Actions/models/actions";
import { StatefulVolumeTrigger } from "../../../Playback/actions/Volume/StatefulVolumeTrigger";

export const StatefulReadAloudVolumeTrigger = (props: StatefulActionTriggerProps) => {
  return <StatefulVolumeTrigger { ...props } className={ volumeStyles.button } />;
};

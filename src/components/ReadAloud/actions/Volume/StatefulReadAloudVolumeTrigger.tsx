"use client";

import volumeStyles from "./assets/styles/thorium-web.readAloudVolume.module.css";

import { StatefulActionTriggerProps } from "../../../Actions/models/actions";
import { StatefulVolumeTrigger } from "../../../Playback/actions/Volume/StatefulVolumeTrigger";

import { useReadAloudMediaOverlay } from "../../Hooks/useReadAloudMediaOverlay";
import { isIOSish } from "@/core/Helpers/getPlatform";

export const StatefulReadAloudVolumeTrigger = (props: StatefulActionTriggerProps) => {
  const { isActive: readsMediaOverlay } = useReadAloudMediaOverlay();

  // iOS ignores media element volume changes
  if (readsMediaOverlay && isIOSish()) return null;

  return <StatefulVolumeTrigger { ...props } className={ volumeStyles.button } />;
};

"use client";

import volumeStyles from "./assets/styles/thorium-web.readAloudVolume.module.css";

import { StatefulActionContainerProps } from "../../../Actions/models/actions";
import { StatefulVolumeContainer } from "../../../Playback/actions/Volume/StatefulVolumeContainer";

import { useReadAloudMediaOverlay } from "../../Hooks/useReadAloudMediaOverlay";
import { isIOSish } from "@/core/Helpers/getPlatform";

export const StatefulReadAloudVolumeContainer = (props: StatefulActionContainerProps) => {
  const { isActive: readsMediaOverlay } = useReadAloudMediaOverlay();

  // iOS ignores media element volume changes
  if (readsMediaOverlay && isIOSish()) return null;

  return (
    <StatefulVolumeContainer
      { ...props }
      className={ volumeStyles.wrapper }
      compounds={ {
        slider: { className: volumeStyles.slider },
        sliderTrack: { className: volumeStyles.sliderTrack },
        sliderThumb: { className: volumeStyles.sliderThumb }
      } }
    />
  );
};

"use client";

import { ThActionsBar, ThActionsBarProps } from "../Actions/ThActionsBar";

export type ThPlaybackControlsProps = ThActionsBarProps;

// Media controls are laid out left to right regardless of the UI direction
export const ThPlaybackControls = (props: ThPlaybackControlsProps) => {
  return <ThActionsBar dir="ltr" { ...props } />;
};

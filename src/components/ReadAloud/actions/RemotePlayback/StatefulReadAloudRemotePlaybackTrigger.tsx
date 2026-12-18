"use client";

import { StatefulActionTriggerProps } from "../../../Actions/models/actions";
import { StatefulRemotePlaybackTrigger } from "../../../Playback/actions/RemotePlayback/StatefulRemotePlaybackTrigger";

export const StatefulReadAloudRemotePlaybackTrigger = (props: StatefulActionTriggerProps) => {
  return <StatefulRemotePlaybackTrigger { ...props } />;
};

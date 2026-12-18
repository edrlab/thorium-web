"use client";

import ReplayIcon from "./assets/icons/replay.svg";
import Replay5Icon from "./assets/icons/replay_5.svg";
import Replay10Icon from "./assets/icons/replay_10.svg";
import Replay30Icon from "./assets/icons/replay_30.svg";

import { StatefulActionIcon } from "../../Actions/Triggers/StatefulActionIcon";

import { useNavigator } from "@/core/Navigator";
import { useAppSelector } from "@/lib/hooks";

const replayIconMap: Record<number, React.ElementType> = {
  5: Replay5Icon,
  10: Replay10Icon,
  30: Replay30Icon,
};

export interface StatefulSkipBackwardButtonProps {
  className: string;
  label: string;
  isDisabled?: boolean;
}

export const StatefulSkipBackwardButton = ({
  className,
  label,
  isDisabled
}: StatefulSkipBackwardButtonProps) => {
  const { playback } = useNavigator();
  const { skipBackward } = playback;
  const isAudio = useAppSelector(state => state.reader.profile === "audio");
  const skipBackwardInterval = useAppSelector(state => state.audioSettings.skipBackwardInterval);

  const Icon = isAudio ? replayIconMap[skipBackwardInterval] ?? ReplayIcon : ReplayIcon;

  return (
    <StatefulActionIcon
      onPress={ skipBackward }
      isDisabled={ isDisabled }
      aria-label={ label }
      tooltipLabel={ label }
      className={ className }
    >
      <Icon aria-hidden="true" focusable="false" />
    </StatefulActionIcon>
  );
};

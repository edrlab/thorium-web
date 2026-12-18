"use client";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { ThPlaybackControls } from "@/core/Components/Playback/ThPlaybackControls";
import { StatefulReadAloudPreviousButton } from "./StatefulReadAloudPreviousButton";
import { StatefulSkipBackwardButton } from "../Playback/controls/StatefulSkipBackwardButton";
import { StatefulPlayPauseButton } from "../Playback/controls/StatefulPlayPauseButton";
import { StatefulSkipForwardButton } from "../Playback/controls/StatefulSkipForwardButton";
import { StatefulReadAloudNextButton } from "./StatefulReadAloudNextButton";

import { useNavigator } from "@/core/Navigator";
import { usePlayPauseFocus } from "./Hooks/usePlayPauseFocus";
import { useReadAloudSkipLabels } from "./Hooks/useReadAloudSkipLabels";
import { useI18n } from "@/i18n/useI18n";

import { useAppSelector } from "@/lib/hooks";

import { PLAY_PAUSE_ID } from "./helpers/playPauseId";

export const StatefulReadAloudPlaybackControls = () => {
  const { t } = useI18n();
  const { readAloud } = useNavigator();
  const isLoading = useAppSelector(state => state.readAloudPlayer.status === "loading");

  const isDisabled = !readAloud || isLoading;
  const playPauseRef = usePlayPauseFocus(isDisabled);
  const skipLabels = useReadAloudSkipLabels();

  return (
    <ThPlaybackControls
      className={ readAloudStyles.playerPlaybackControls }
      aria-label={ t("audio.player.controls") }
    >
      <StatefulReadAloudPreviousButton isDisabled={ isDisabled } />
      <StatefulSkipBackwardButton
        className={ readAloudStyles.skipBackwardButton }
        label={ skipLabels.skipBackward }
        isDisabled={ isDisabled }
      />
      <StatefulPlayPauseButton
        ref={ playPauseRef }
        id={ PLAY_PAUSE_ID }
        className={ readAloudStyles.playPauseButton }
        isDisabled={ isDisabled }
      />
      <StatefulSkipForwardButton
        className={ readAloudStyles.skipForwardButton }
        label={ skipLabels.skipForward }
        isDisabled={ isDisabled }
      />
      <StatefulReadAloudNextButton isDisabled={ isDisabled } />
    </ThPlaybackControls>
  );
};

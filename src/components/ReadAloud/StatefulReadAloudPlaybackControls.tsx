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
import { useI18n } from "@/i18n/useI18n";

import { useAppSelector } from "@/lib/hooks";

import { PLAY_PAUSE_ID } from "./helpers/playPauseId";

export const StatefulReadAloudPlaybackControls = () => {
  const { t } = useI18n();
  const { readAloud } = useNavigator();
  const isLoading = useAppSelector(state => state.readAloudPlayer.status === "loading");

  const isDisabled = !readAloud || isLoading;
  const playPauseRef = usePlayPauseFocus(isDisabled);

  return (
    <ThPlaybackControls
      className={ readAloudStyles.playerPlaybackControls }
      aria-label={ t("audio.player.controls") }
      previous={ <StatefulReadAloudPreviousButton isDisabled={ isDisabled } /> }
      skipBackward={ <StatefulSkipBackwardButton className={ readAloudStyles.skipBackwardButton } isDisabled={ isDisabled } /> }
      playPause={
        <StatefulPlayPauseButton
          ref={ playPauseRef }
          id={ PLAY_PAUSE_ID }
          className={ readAloudStyles.playPauseButton }
          isDisabled={ isDisabled }
        />
      }
      skipForward={ <StatefulSkipForwardButton className={ readAloudStyles.skipForwardButton } isDisabled={ isDisabled } /> }
      next={ <StatefulReadAloudNextButton isDisabled={ isDisabled } /> }
    />
  );
};

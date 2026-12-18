"use client";

import audioStyles from "./assets/styles/thorium-web.audioPlayback.module.css";

import { StatefulPreviousButton } from "./StatefulPreviousButton";
import { StatefulSkipBackwardButton } from "../../Playback/controls/StatefulSkipBackwardButton";
import { StatefulPlayPauseButton } from "../../Playback/controls/StatefulPlayPauseButton";
import { StatefulSkipForwardButton } from "../../Playback/controls/StatefulSkipForwardButton";
import { StatefulNextButton } from "./StatefulNextButton";

import { ThPlaybackControls } from "@/core/Components/Playback/ThPlaybackControls";

import { useI18n } from "@/i18n/useI18n";
import { useAppSelector } from "@/lib/hooks";

export const StatefulAudioPlaybackControls = () => {
  const { t } = useI18n();
  const isTrackReady = useAppSelector(state => state.player.isTrackReady);
  const isStalled = useAppSelector(state => state.player.isStalled);

  return (
    <ThPlaybackControls
      className={ audioStyles.audioControls }
      aria-label={ t("audio.player.controls") }
    >
      <StatefulPreviousButton isDisabled={ !isTrackReady || isStalled } />
      <StatefulSkipBackwardButton
        className={ audioStyles.audioSkipBackwardButton }
        label={ t("reader.playback.actions.skipBackward.descriptive") }
        isDisabled={ !isTrackReady || isStalled }
      />
      <StatefulPlayPauseButton
        className={ audioStyles.audioPlayPauseButton }
        isDisabled={ !isTrackReady || isStalled }
      />
      <StatefulSkipForwardButton
        className={ audioStyles.audioSkipForwardButton }
        label={ t("reader.playback.actions.skipForward.descriptive") }
        isDisabled={ !isTrackReady || isStalled }
      />
      <StatefulNextButton isDisabled={ !isTrackReady || isStalled } />
    </ThPlaybackControls>
  );
};

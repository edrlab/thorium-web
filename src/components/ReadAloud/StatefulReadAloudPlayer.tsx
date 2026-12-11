"use client";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import ReadAloudIcon from "./assets/icons/text_to_speech.svg";

import { ThPublicationMetadata } from "@/core/Components/Playback/ThPublicationMetadata";
import { ThPlaybackControls } from "@/core/Components/Playback/ThPlaybackControls";
import { StatefulCover } from "../Playback/StatefulCover";
import { StatefulSkipBackwardButton } from "../Playback/controls/StatefulSkipBackwardButton";
import { StatefulPlayPauseButton } from "../Playback/controls/StatefulPlayPauseButton";
import { StatefulSkipForwardButton } from "../Playback/controls/StatefulSkipForwardButton";
import { StatefulReadAloudMediaActions } from "./StatefulReadAloudMediaActions";

import { useNavigator } from "@/core/Navigator";
import { usePlayPauseFocus } from "./Hooks/usePlayPauseFocus";
import { useI18n } from "@/i18n/useI18n";

import { useAppSelector } from "@/lib/hooks";

import { PLAY_PAUSE_ID } from "./helpers/playPauseId";

export const StatefulReadAloudPlayer = () => {
  const { t } = useI18n();
  const { readAloud } = useNavigator();
  const metadata = useAppSelector(state => state.readAloudPlayer.metadata);
  const progress = useAppSelector(state => state.publication.progress);
  const isLoading = useAppSelector(state => state.readAloudPlayer.status === "loading");

  const isDisabled = !readAloud || isLoading;
  const playPauseRef = usePlayPauseFocus(isDisabled);
  const title = metadata?.title ?? progress?.title ?? "";
  const chapter = progress?.progression?.currentChapter;

  return (
    <div className={ readAloudStyles.player }>
      <div className={ readAloudStyles.playerCover }>
        <StatefulCover
          coverUrl={ metadata?.coverUrl }
          title={ title }
          placeholder={ <ReadAloudIcon /> }
          className={ readAloudStyles.playerCoverFigure }
          compounds={ {
            image: { className: readAloudStyles.playerCoverImage },
            placeholder: { className: readAloudStyles.playerCoverPlaceholder },
            loadingOverlay: { className: readAloudStyles.playerCoverLoadingOverlay },
            loadingIcon: { className: readAloudStyles.playerCoverLoadingIcon }
          } }
        />
      </div>
      <ThPublicationMetadata
        className={ readAloudStyles.playerMetadata }
        title={ title }
        subtitle={ metadata?.subtitle }
        authors={ metadata?.authors }
        order={ ["titleWithSubtitle", "authors"] }
        extra={ chapter && <p className={ readAloudStyles.playerChapter }>{ chapter }</p> }
        compounds={ {
          titleGroup: { className: readAloudStyles.playerMetadataTitleGroup },
          title: { className: readAloudStyles.playerMetadataTitle },
          subtitle: { className: readAloudStyles.playerMetadataSubtitle },
          authors: { className: readAloudStyles.playerMetadataAuthors }
        } }
      />
      <ThPlaybackControls
        className={ readAloudStyles.playerPlaybackControls }
        aria-label={ t("audio.player.controls") }
        skipBackward={ <StatefulSkipBackwardButton className={ readAloudStyles.skipBackwardButton } isDisabled={ isDisabled } /> }
        playPause={ <StatefulPlayPauseButton ref={ playPauseRef } id={ PLAY_PAUSE_ID } className={ readAloudStyles.playPauseButton } isDisabled={ isDisabled } /> }
        skipForward={ <StatefulSkipForwardButton className={ readAloudStyles.skipForwardButton } isDisabled={ isDisabled } /> }
      />
      <StatefulReadAloudMediaActions />
    </div>
  );
};

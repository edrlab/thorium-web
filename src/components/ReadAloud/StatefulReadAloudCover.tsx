"use client";

import { Ref } from "react";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import ReadAloudIcon from "./assets/icons/text_to_speech.svg";

import { StatefulCover } from "../Playback/StatefulCover";

import { useAppSelector } from "@/lib/hooks";

export const StatefulReadAloudCover = ({ ref }: { ref?: Ref<HTMLElement> }) => {
  const metadata = useAppSelector(state => state.readAloudPlayer.metadata);
  const progress = useAppSelector(state => state.publication.progress);

  return (
    <div className={ readAloudStyles.playerCover }>
      <StatefulCover
        ref={ ref }
        coverUrl={ metadata?.coverUrl }
        title={ metadata?.title ?? progress?.title ?? "" }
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
  );
};

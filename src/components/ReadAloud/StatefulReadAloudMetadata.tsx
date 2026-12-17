"use client";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { ThPublicationMetadata } from "@/core/Components/Playback/ThPublicationMetadata";

import { useAppSelector } from "@/lib/hooks";

export const StatefulReadAloudMetadata = () => {
  const metadata = useAppSelector(state => state.readAloudPlayer.metadata);
  const progress = useAppSelector(state => state.publication.progress);

  const chapter = useAppSelector(state => state.readAloudPlayer.navigation.chapter);

  return (
    <ThPublicationMetadata
      className={ readAloudStyles.playerMetadata }
      title={ metadata?.title ?? progress?.title ?? "" }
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
  );
};

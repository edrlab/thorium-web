"use client";

import { ReactNode } from "react";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { ThPublicationMetadata } from "@/core/Components/Playback/ThPublicationMetadata";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";

import { useAppSelector } from "@/lib/hooks";

export const StatefulReadAloudMetadata = ({ children }: { children?: ReactNode }) => {
  const { preferences } = useReadAloudPreferences();
  const metadata = useAppSelector(state => state.readAloudPlayer.metadata);
  const progress = useAppSelector(state => state.publication.progress);

  return (
    <ThPublicationMetadata
      className={ readAloudStyles.playerMetadata }
      title={ metadata?.title ?? progress?.title ?? "" }
      subtitle={ metadata?.subtitle }
      authors={ metadata?.authors }
      order={ preferences.publicationMetadata.order }
      extra={ children }
      compounds={ {
        titleGroup: { className: readAloudStyles.playerMetadataTitleGroup },
        title: { className: readAloudStyles.playerMetadataTitle },
        subtitle: { className: readAloudStyles.playerMetadataSubtitle },
        authors: { className: readAloudStyles.playerMetadataAuthors }
      } }
    />
  );
};

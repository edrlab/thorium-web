"use client";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { StatefulReadAloudCover } from "./StatefulReadAloudCover";
import { StatefulReadAloudMetadata } from "./StatefulReadAloudMetadata";
import { StatefulReadAloudChapter } from "./StatefulReadAloudChapter";
import { StatefulReadAloudPlaybackControls } from "./StatefulReadAloudPlaybackControls";
import { StatefulReadAloudMediaActions } from "./StatefulReadAloudMediaActions";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";

export const StatefulReadAloudPlayer = () => {
  const { preferences } = useReadAloudPreferences();

  return (
    <div className={ readAloudStyles.player }>
      <StatefulReadAloudCover />
      <StatefulReadAloudMetadata>
        <StatefulReadAloudChapter />
      </StatefulReadAloudMetadata>
      <StatefulReadAloudPlaybackControls />
      <StatefulReadAloudMediaActions displayOrder={ preferences.actions.expanded.displayOrder } />
    </div>
  );
};

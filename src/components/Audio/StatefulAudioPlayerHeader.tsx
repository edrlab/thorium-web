"use client";

import audioLayoutStyles from "./assets/styles/thorium-web.audio.app.module.css";
import readerHeaderStyles from "../assets/styles/thorium-web.reader.header.module.css";
import overflowMenuStyles from "../Actions/assets/styles/thorium-web.overflow.module.css";

import { StatefulPlayerHeader } from "../Playback/StatefulPlayerHeader";

import { useAudioPreferences } from "@/preferences/hooks/useAudioPreferences";

import classNames from "classnames";

export const StatefulAudioPlayerHeader = ({
  actionKeys,
  actionsOrder,
}: {
  actionKeys: string[];
  actionsOrder: string[];
}) => {
  const { preferences } = useAudioPreferences();

  return (
    <StatefulPlayerHeader
      actionKeys={ actionKeys }
      prefs={{ ...preferences.actions.secondary, displayOrder: actionsOrder }}
      className={ classNames(audioLayoutStyles.topBar, readerHeaderStyles.header) }
      compounds={{
        backLink: { className: readerHeaderStyles.backlinkWrapper },
        actions: { className: readerHeaderStyles.actionsWrapper },
        overflowMenu: { className: overflowMenuStyles.hint }
      }}
    />
  );
};

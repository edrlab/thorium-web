"use client";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { ThActionsBar } from "@/core/Components/Actions/ThActionsBar";
import { PlaybackActionPair } from "../Playback/actions/PlaybackActionPair";
import { usePlugins } from "@/components/Plugins/PluginProvider";

import { useI18n } from "@/i18n/useI18n";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";

export const StatefulReadAloudMediaActions = () => {
  const { t } = useI18n();
  const { preferences } = useReadAloudPreferences();
  const { readAloudActionsMap } = usePlugins();

  const displayOrder = preferences.actions.expanded.displayOrder;

  return (
    <ThActionsBar className={ readAloudStyles.readAloudExpandedActions } aria-label={ t("reader.readAloud.player.mediaActions") }>
      { displayOrder.map(key => {
        const action = readAloudActionsMap[key];
        if (!action) return null;
        return <PlaybackActionPair key={ key } action={ action } />;
      }) }
    </ThActionsBar>
  );
};

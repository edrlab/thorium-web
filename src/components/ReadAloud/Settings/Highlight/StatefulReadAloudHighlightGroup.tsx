"use client";

import { useCallback } from "react";

import {
  defaultReadAloudHighlightMain,
  defaultReadAloudHighlightSubpanel,
  ThReadAloudHighlightKeys,
  ThReadAloudSettingsContainerKeys
} from "@/preferences/models";

import { StatefulGroupWrapper } from "../../../Settings/StatefulGroupWrapper";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { usePlugins } from "../../../Plugins/PluginProvider";
import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudSettingsContainer } from "@/lib/readAloudPlayerReducer";

export const StatefulReadAloudHighlightGroup = () => {
  const { preferences } = useReadAloudPreferences();
  const { t } = useI18n();
  const { readAloudHighlightSettingsComponentsMap } = usePlugins();
  const { hasVisual } = useNavigator();

  const highlightPrefs = preferences.settings.highlight;

  const dispatch = useAppDispatch();

  const setHighlightContainer = useCallback(() => {
    dispatch(setReadAloudSettingsContainer(ThReadAloudSettingsContainerKeys.highlight));
  }, [dispatch]);

  // Nothing is highlighted without the publication on screen
  if (!hasVisual) return null;

  return (
    <>
    <StatefulGroupWrapper<ThReadAloudHighlightKeys>
      label={ t("reader.playback.preferences.readAloud.highlight.title") }
      moreLabel={ t("reader.readAloud.settings.highlight.advanced.trigger") }
      moreTooltip={ t("reader.readAloud.settings.highlight.advanced.tooltip") }
      onPressMore={ setHighlightContainer }
      componentsMap={ readAloudHighlightSettingsComponentsMap }
      prefs={ {
        main: highlightPrefs?.main ?? defaultReadAloudHighlightMain,
        subPanel: highlightPrefs?.subPanel === null ? null : highlightPrefs?.subPanel ?? defaultReadAloudHighlightSubpanel,
        header: highlightPrefs?.header
      } }
      defaultPrefs={ {
        main: defaultReadAloudHighlightMain,
        subPanel: defaultReadAloudHighlightSubpanel
      }}
    />
    </>
  );
}

export const StatefulReadAloudHighlightGroupContainer = () => {
  const { preferences } = useReadAloudPreferences();
  const { readAloudHighlightSettingsComponentsMap } = usePlugins();

  const subPanel = preferences.settings.highlight?.subPanel ?? defaultReadAloudHighlightSubpanel;

  return(
    <>
    { subPanel.map((key: ThReadAloudHighlightKeys) => {
      const match = readAloudHighlightSettingsComponentsMap[key];
      if (!match) {
        console.warn(`Setting key "${ key }" not found in the plugin registry while present in preferences.`);
        return null;
      }
      return <match.Comp key={ key } standalone={ true } />;
    }) }
    </>
  )
}

"use client";

import { useCallback } from "react";

import {
  defaultReadAloudProsodyMain,
  defaultReadAloudProsodySubpanel,
  ThReadAloudProsodyKeys,
  ThReadAloudSettingsContainerKeys
} from "@/preferences/models";

import { StatefulGroupWrapper } from "../../../Settings/StatefulGroupWrapper";

import { usePreferences } from "@/preferences/hooks/usePreferences";
import { usePlugins } from "../../../Plugins/PluginProvider";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudSettingsContainer } from "@/lib/readAloudPlayerReducer";

export const StatefulReadAloudProsodyGroup = () => {
  const { preferences } = usePreferences();
  const { t } = useI18n();
  const { readAloudProsodySettingsComponentsMap } = usePlugins();

  const prosodyPrefs = preferences.readAloud.settings.prosody;

  const dispatch = useAppDispatch();

  const setProsodyContainer = useCallback(() => {
    dispatch(setReadAloudSettingsContainer(ThReadAloudSettingsContainerKeys.prosody));
  }, [dispatch]);

  return (
    <>
    <StatefulGroupWrapper<ThReadAloudProsodyKeys>
      label={ t("reader.playback.preferences.readAloud.prosody.title") }
      moreLabel={ t("reader.readAloud.settings.prosody.advanced.trigger") }
      moreTooltip={ t("reader.readAloud.settings.prosody.advanced.tooltip") }
      onPressMore={ setProsodyContainer }
      componentsMap={ readAloudProsodySettingsComponentsMap }
      prefs={ {
        main: prosodyPrefs?.main ?? defaultReadAloudProsodyMain,
        subPanel: prosodyPrefs?.subPanel === null ? null : prosodyPrefs?.subPanel ?? defaultReadAloudProsodySubpanel,
        header: prosodyPrefs?.header
      } }
      defaultPrefs={ {
        main: defaultReadAloudProsodyMain,
        subPanel: defaultReadAloudProsodySubpanel
      }}
    />
    </>
  );
}

export const StatefulReadAloudProsodyGroupContainer = () => {
  const { preferences } = usePreferences();
  const { readAloudProsodySettingsComponentsMap } = usePlugins();

  const subPanel = preferences.readAloud.settings.prosody?.subPanel ?? defaultReadAloudProsodySubpanel;

  return(
    <>
    { subPanel.map((key: ThReadAloudProsodyKeys) => {
      const match = readAloudProsodySettingsComponentsMap[key];
      if (!match) {
        console.warn(`Setting key "${ key }" not found in the plugin registry while present in preferences.`);
        return null;
      }
      return <match.Comp key={ key } standalone={ true } />;
    }) }
    </>
  )
}

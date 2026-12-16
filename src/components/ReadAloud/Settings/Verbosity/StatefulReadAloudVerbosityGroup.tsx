"use client";

import { useCallback } from "react";

import {
  defaultReadAloudVerbosityMain,
  defaultReadAloudVerbositySubpanel,
  ThReadAloudVerbosityKeys,
  ThReadAloudSettingsContainerKeys
} from "@/preferences/models";

import { StatefulGroupWrapper } from "../../../Settings/StatefulGroupWrapper";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { usePlugins } from "../../../Plugins/PluginProvider";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudSettingsContainer } from "@/lib/readAloudPlayerReducer";

export const StatefulReadAloudVerbosityGroup = () => {
  const { preferences } = useReadAloudPreferences();
  const { t } = useI18n();
  const { readAloudVerbositySettingsComponentsMap } = usePlugins();

  const verbosityPrefs = preferences.settings.verbosity;

  const dispatch = useAppDispatch();

  const setVerbosityContainer = useCallback(() => {
    dispatch(setReadAloudSettingsContainer(ThReadAloudSettingsContainerKeys.verbosity));
  }, [dispatch]);

  return (
    <>
    <StatefulGroupWrapper<ThReadAloudVerbosityKeys>
      label={ t("reader.playback.preferences.readAloud.verbosity.title") }
      moreLabel={ t("reader.readAloud.settings.verbosity.advanced.trigger") }
      moreTooltip={ t("reader.readAloud.settings.verbosity.advanced.tooltip") }
      onPressMore={ setVerbosityContainer }
      componentsMap={ readAloudVerbositySettingsComponentsMap }
      prefs={ {
        main: verbosityPrefs?.main ?? defaultReadAloudVerbosityMain,
        subPanel: verbosityPrefs?.subPanel === null ? null : verbosityPrefs?.subPanel ?? defaultReadAloudVerbositySubpanel,
        header: verbosityPrefs?.header
      } }
      defaultPrefs={ {
        main: defaultReadAloudVerbosityMain,
        subPanel: defaultReadAloudVerbositySubpanel
      }}
    />
    </>
  );
}

export const StatefulReadAloudVerbosityGroupContainer = () => {
  const { preferences } = useReadAloudPreferences();
  const { readAloudVerbositySettingsComponentsMap } = usePlugins();

  const subPanel = preferences.settings.verbosity?.subPanel ?? defaultReadAloudVerbositySubpanel;

  return(
    <>
    { subPanel.map((key: ThReadAloudVerbosityKeys) => {
      const match = readAloudVerbositySettingsComponentsMap[key];
      if (!match) {
        console.warn(`Setting key "${ key }" not found in the plugin registry while present in preferences.`);
        return null;
      }
      return <match.Comp key={ key } standalone={ true } />;
    }) }
    </>
  )
}

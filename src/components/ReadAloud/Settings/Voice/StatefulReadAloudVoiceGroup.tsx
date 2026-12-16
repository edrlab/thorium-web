"use client";

import { useCallback } from "react";

import {
  defaultReadAloudVoiceMain,
  defaultReadAloudVoiceSubpanel,
  ThReadAloudVoiceKeys,
  ThReadAloudSettingsContainerKeys
} from "@/preferences/models";

import { StatefulGroupWrapper } from "../../../Settings/StatefulGroupWrapper";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { usePlugins } from "../../../Plugins/PluginProvider";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudSettingsContainer } from "@/lib/readAloudPlayerReducer";

export const StatefulReadAloudVoiceGroup = () => {
  const { preferences } = useReadAloudPreferences();
  const { t } = useI18n();
  const { readAloudVoiceSettingsComponentsMap } = usePlugins();

  const voicePrefs = preferences.settings.voice;

  const dispatch = useAppDispatch();

  const setVoiceContainer = useCallback(() => {
    dispatch(setReadAloudSettingsContainer(ThReadAloudSettingsContainerKeys.voice));
  }, [dispatch]);

  return (
    <>
    <StatefulGroupWrapper<ThReadAloudVoiceKeys>
      label={ t("reader.playback.preferences.readAloud.voice.title") }
      moreLabel={ t("reader.readAloud.settings.voice.advanced.trigger") }
      moreTooltip={ t("reader.readAloud.settings.voice.advanced.tooltip") }
      onPressMore={ setVoiceContainer }
      componentsMap={ readAloudVoiceSettingsComponentsMap }
      prefs={ {
        main: voicePrefs?.main ?? defaultReadAloudVoiceMain,
        subPanel: voicePrefs?.subPanel === null ? null : voicePrefs?.subPanel ?? defaultReadAloudVoiceSubpanel,
        header: voicePrefs?.header
      } }
      defaultPrefs={ {
        main: defaultReadAloudVoiceMain,
        subPanel: defaultReadAloudVoiceSubpanel
      }}
    />
    </>
  );
}

export const StatefulReadAloudVoiceGroupContainer = () => {
  const { preferences } = useReadAloudPreferences();
  const { readAloudVoiceSettingsComponentsMap } = usePlugins();

  const subPanel = preferences.settings.voice?.subPanel ?? defaultReadAloudVoiceSubpanel;

  return(
    <>
    { subPanel.map((key: ThReadAloudVoiceKeys) => {
      const match = readAloudVoiceSettingsComponentsMap[key];
      if (!match) {
        console.warn(`Setting key "${ key }" not found in the plugin registry while present in preferences.`);
        return null;
      }
      return <match.Comp key={ key } standalone={ true } />;
    }) }
    </>
  )
}

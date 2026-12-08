"use client";

import { useCallback } from "react";

import {
  defaultReadAloudVoiceMain,
  defaultReadAloudVoiceSubpanel,
  ThReadAloudVoiceKeys,
  ThReadAloudSettingsContainerKeys
} from "@/preferences/models";

import { StatefulGroupWrapper } from "../../../Settings/StatefulGroupWrapper";

import { usePreferences } from "@/preferences/hooks/usePreferences";
import { usePlugins } from "../../../Plugins/PluginProvider";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudSettingsContainer } from "@/lib/readAloudPlayerReducer";

export const StatefulReadAloudVoiceGroup = () => {
  const { preferences } = usePreferences();
  const { t } = useI18n();
  const { readAloudVoiceSettingsComponentsMap } = usePlugins();

  const voicePrefs = preferences.readAloud.settings.voice;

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
  const { preferences } = usePreferences();
  const { readAloudVoiceSettingsComponentsMap } = usePlugins();

  const subPanel = preferences.readAloud.settings.voice?.subPanel ?? defaultReadAloudVoiceSubpanel;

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

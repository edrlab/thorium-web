"use client";

import { Key, useCallback, useEffect, useState } from "react";

import { getVoiceId, ReadiumSpeechVoice } from "@readium/navigator";

import { ThReadAloudKeys } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import settingsStyles from "../../../Settings/assets/styles/thorium-web.reader.settings.module.css";

import { StatefulDropdown } from "../../../Settings/StatefulDropdown";
import { Collection, Header, ListBox, ListBoxItem, ListBoxSection } from "react-aria-components";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { getMainVoiceId } from "../../helpers/getMainVoiceId";
import { groupVoicesByRegion } from "../../helpers/groupVoicesByRegion";
import { polyfillRegionFlags } from "../../helpers/polyfillRegionFlags";
import { getStoredVoices, getVoiceLanguageKey, toVoicePreference } from "../../helpers/voicePreference";
import { useReadAloudLanguage } from "../../Hooks/useReadAloudLanguage";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudVoice } from "@/lib/readAloudSettingsReducer";

export interface StatefulReadAloudLanguageVoiceProps extends StatefulSettingsItemProps {
  language?: string;
  label: string;
  onChange?: (voice: ReadiumSpeechVoice) => void;
}

// The voice of one of the publication's languages, kept with the others
export const StatefulReadAloudLanguageVoice = ({ standalone = true, language, label, onChange }: StatefulReadAloudLanguageVoiceProps) => {
  const { i18n } = useI18n();

  const readAloud = useNavigator().readAloud;
  const storedVoices = useAppSelector(state => state.readAloudSettings.voice);
  const navigatorVoice = useAppSelector(state => state.readAloudPlayer.navigatorVoice);
  const mainLanguage = useReadAloudLanguage();
  const dispatch = useAppDispatch();

  const prefKey = getPreferenceKey(ThReadAloudKeys.voice, "readAloud");
  const languageKey = getVoiceLanguageKey(language);

  const [voices, setVoices] = useState<ReadiumSpeechVoice[]>([]);

  useEffect(() => {
    polyfillRegionFlags();
  }, []);

  useEffect(() => {
    if (!readAloud) return;
    let cancelled = false;
    readAloud.getVoices({ languages: language ? [language] : undefined }).then((list) => {
      if (!cancelled) setVoices(list);
    });
    return () => {
      cancelled = true;
    };
  }, [readAloud, language]);

  const currentVoice = getStoredVoices(storedVoices)[languageKey] ?? getMainVoiceId(navigatorVoice, language);

  const voiceGroups = groupVoicesByRegion(voices, i18n.language);

  const updatePreference = useCallback(async (key: Key | null) => {
    if (!readAloud || !key || key === currentVoice) return;

    const selectedVoice = voices.find((item) => getVoiceId(item) === key);
    if (!selectedVoice) return;

    const voiceId = getVoiceId(selectedVoice);
    const nextVoices = { ...getStoredVoices(storedVoices), [languageKey]: voiceId };
    await readAloud.submitPreferences({ [prefKey]: toVoicePreference(nextVoices, mainLanguage) });
    dispatch(setReadAloudVoice({ language: languageKey, voice: voiceId }));
    onChange?.(selectedVoice);
  }, [readAloud, currentVoice, voices, storedVoices, languageKey, prefKey, mainLanguage, dispatch, onChange]);

  return (
    <StatefulDropdown
      standalone={ standalone }
      label={ label }
      selectedKey={ currentVoice }
      onSelectionChange={ updatePreference }
      isDisabled={ !readAloud || voiceGroups.length === 0 }
      compounds={ {
        listbox: (
          <ListBox
            className={ settingsStyles.dropdownListbox }
            items={ voiceGroups }
          >
            { (group) => (
              <ListBoxSection
                className={ settingsStyles.dropdownListboxSection }
                id={ group.id }
                key={ group.id }
              >
                <Header className={ settingsStyles.dropdownListboxHeader }>
                  { group.flag && <span className={ settingsStyles.dropdownListboxHeaderFlag } aria-hidden="true">{ group.flag }</span> }
                  { group.label }
                </Header>
                <Collection items={ group.voices }>
                  { (item) => (
                    <ListBoxItem
                      className={ settingsStyles.dropdownListboxItem }
                      id={ getVoiceId(item) }
                      key={ getVoiceId(item) }
                      textValue={ item.label }
                    >
                      { item.label }
                    </ListBoxItem>
                  )}
                </Collection>
              </ListBoxSection>
            )}
          </ListBox>
        )
      }}
    />
  )
}

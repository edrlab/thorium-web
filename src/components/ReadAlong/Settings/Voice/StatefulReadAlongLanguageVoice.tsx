"use client";

import { Key, useCallback, useEffect, useState } from "react";

import { getVoiceId, ReadiumSpeechVoice } from "@readium/navigator";

import { ThReadAlongKeys } from "@/preferences";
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
import { useReadAlongLanguage } from "../../Hooks/useReadAlongLanguage";
import { useReadAlongMediaOverlay } from "../../Hooks/useReadAlongMediaOverlay";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAlongMediaOverlay, setReadAlongVoice } from "@/lib/readAlongSettingsReducer";

const MEDIA_OVERLAY_KEY = "mediaOverlay";

export interface StatefulReadAlongLanguageVoiceProps extends StatefulSettingsItemProps {
  language?: string;
  label: string;
  /** `null` when the media overlays are picked */
  onChange?: (voice: ReadiumSpeechVoice | null) => void;
}

// The voice of one of the publication's languages, kept with the others
// Media overlays read the whole publication, so they are offered with the voices of its main language only
export const StatefulReadAlongLanguageVoice = ({ standalone = true, language, label, onChange }: StatefulReadAlongLanguageVoiceProps) => {
  const { t, i18n } = useI18n();

  const readAloud = useNavigator().readAloud;
  const storedVoices = useAppSelector(state => state.readAlongSettings.voice);
  const navigatorVoice = useAppSelector(state => state.readAlongPlayer.navigatorVoice);
  const mainLanguage = useReadAlongLanguage();
  const mediaOverlay = useReadAlongMediaOverlay();
  const dispatch = useAppDispatch();

  const prefKey = getPreferenceKey(ThReadAlongKeys.voice, "readAlong");
  const mediaOverlayPrefKey = getPreferenceKey(ThReadAlongKeys.mediaOverlay, "readAlong");
  const languageKey = getVoiceLanguageKey(language);
  const offersMediaOverlay = mediaOverlay.isAvailable && languageKey === getVoiceLanguageKey(mainLanguage);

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
  const selectedKey = offersMediaOverlay && mediaOverlay.isActive ? MEDIA_OVERLAY_KEY : currentVoice;

  const voiceGroups = groupVoicesByRegion(voices, i18n.language);

  const updatePreference = useCallback(async (key: Key | null) => {
    if (!readAloud || !key || key === selectedKey) return;

    if (key === MEDIA_OVERLAY_KEY) {
      await readAloud.submitPreferences({ [mediaOverlayPrefKey]: true });
      dispatch(setReadAlongMediaOverlay(true));
      onChange?.(null);
      return;
    }

    const selectedVoice = voices.find((item) => getVoiceId(item) === key);
    if (!selectedVoice) return;

    const voiceId = getVoiceId(selectedVoice);
    const nextVoices = { ...getStoredVoices(storedVoices), [languageKey]: voiceId };
    await readAloud.submitPreferences({
      [prefKey]: toVoicePreference(nextVoices, mainLanguage),
      ...(offersMediaOverlay && { [mediaOverlayPrefKey]: false })
    });
    dispatch(setReadAlongVoice({ language: languageKey, voice: voiceId }));
    if (offersMediaOverlay) dispatch(setReadAlongMediaOverlay(false));
    onChange?.(selectedVoice);
  }, [readAloud, selectedKey, voices, storedVoices, languageKey, prefKey, mediaOverlayPrefKey, offersMediaOverlay, mainLanguage, dispatch, onChange]);

  const mediaOverlayLabel = t("reader.playback.preferences.readAloud.voice.prerecorded");

  return (
    <StatefulDropdown
      standalone={ standalone }
      label={ label }
      selectedKey={ selectedKey }
      onSelectionChange={ updatePreference }
      isDisabled={ !readAloud || (voiceGroups.length === 0 && !offersMediaOverlay) }
      compounds={ {
        listbox: (
          <ListBox className={ settingsStyles.dropdownListbox }>
            { offersMediaOverlay && (
              <ListBoxItem
                className={ settingsStyles.dropdownListboxItem }
                id={ MEDIA_OVERLAY_KEY }
                textValue={ mediaOverlayLabel }
              >
                { mediaOverlayLabel }
              </ListBoxItem>
            ) }
            <Collection items={ voiceGroups }>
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
            </Collection>
          </ListBox>
        )
      }}
    />
  )
}

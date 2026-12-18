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
import { useReadAloudMediaOverlay } from "../../Hooks/useReadAloudMediaOverlay";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudMediaOverlay, setReadAloudVoice } from "@/lib/readAloudSettingsReducer";

const MEDIA_OVERLAY_KEY = "mediaOverlay";

export interface StatefulReadAloudLanguageVoiceProps extends StatefulSettingsItemProps {
  language?: string;
  label: string;
  /** `null` when the media overlays are picked */
  onChange?: (voice: ReadiumSpeechVoice | null) => void;
}

// The voice of one of the publication's languages, kept with the others
// Media overlays read the whole publication, so they are offered with the voices of its main language only
export const StatefulReadAloudLanguageVoice = ({ standalone = true, language, label, onChange }: StatefulReadAloudLanguageVoiceProps) => {
  const { t, i18n } = useI18n();

  const readAloud = useNavigator().readAloud;
  const storedVoices = useAppSelector(state => state.readAloudSettings.voice);
  const navigatorVoice = useAppSelector(state => state.readAloudPlayer.navigatorVoice);
  const mainLanguage = useReadAloudLanguage();
  const mediaOverlay = useReadAloudMediaOverlay();
  const dispatch = useAppDispatch();

  const prefKey = getPreferenceKey(ThReadAloudKeys.voice, "readAloud");
  const mediaOverlayPrefKey = getPreferenceKey(ThReadAloudKeys.mediaOverlay, "readAloud");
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
      dispatch(setReadAloudMediaOverlay(true));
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
    dispatch(setReadAloudVoice({ language: languageKey, voice: voiceId }));
    if (offersMediaOverlay) dispatch(setReadAloudMediaOverlay(false));
    onChange?.(selectedVoice);
  }, [readAloud, selectedKey, voices, storedVoices, languageKey, prefKey, mediaOverlayPrefKey, offersMediaOverlay, mainLanguage, dispatch, onChange]);

  const mediaOverlayLabel = t("reader.playback.preferences.readAloud.voice.prerecorded");

  // Only the main language offers media overlays, which don't use the voices of other languages
  const isDisabled = !readAloud || (!offersMediaOverlay && (voiceGroups.length === 0 || mediaOverlay.isActive));

  return (
    <StatefulDropdown
      standalone={ standalone }
      label={ label }
      selectedKey={ selectedKey }
      onSelectionChange={ updatePreference }
      isDisabled={ isDisabled }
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

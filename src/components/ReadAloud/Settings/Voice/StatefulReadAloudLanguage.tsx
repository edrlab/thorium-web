"use client";

import { Key, useCallback } from "react";

import { LanguageMode } from "@readium/navigator";
import { ThReadAloudKeys } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import settingsStyles from "../../../Settings/assets/styles/thorium-web.reader.settings.module.css";

import { StatefulDropdown } from "../../../Settings/StatefulDropdown";
import { ListBox, ListBoxItem } from "react-aria-components";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { useReadAloudMediaOverlay } from "../../Hooks/useReadAloudMediaOverlay";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudLanguage } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudLanguage = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const language = useAppSelector(state => state.readAloudSettings.language);
  const dispatch = useAppDispatch();

  const readAloud = useNavigator().readAloud;
  // Media overlays are recorded in their own language
  const { isActive: readsMediaOverlay } = useReadAloudMediaOverlay();

  const supportedValues = readAloud?.preferencesEditor?.language.supportedValues ?? [];

  const items = supportedValues.map((value) => ({
    id: value,
    label: t(`reader.playback.preferences.readAloud.language.${ value === "block-level" ? "blockLevel" : value }`)
  }));

  const prefKey = getPreferenceKey(ThReadAloudKeys.language, "readAloud");

  const updatePreference = useCallback(async (key: Key | null) => {
    if (!readAloud || !key) return;
    await readAloud.submitPreferences({ [prefKey]: key as LanguageMode });
    dispatch(setReadAloudLanguage(readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  return (
    <StatefulDropdown
      standalone={ standalone }
      label={ t("reader.playback.preferences.readAloud.language.title") }
      selectedKey={ language ?? readAloud?.getSetting(prefKey) ?? null }
      onSelectionChange={ updatePreference }
      isDisabled={ !readAloud || items.length === 0 || readsMediaOverlay }
      compounds={ {
        listbox: (
          <ListBox
            className={ settingsStyles.dropdownListbox }
            items={ items }
          >
            { (item) => (
              <ListBoxItem
                className={ settingsStyles.dropdownListboxItem }
                id={ item.id }
                key={ item.id }
                textValue={ item.label }
              >
                { item.label }
              </ListBoxItem>
            )}
          </ListBox>
        )
      }}
    />
  )
}

"use client";

import { Key, useCallback } from "react";

import { ReadAloudAutoPause } from "@readium/navigator";
import { ThReadAloudKeys } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import settingsStyles from "../../../Settings/assets/styles/thorium-web.reader.settings.module.css";

import { StatefulDropdown } from "../../../Settings/StatefulDropdown";
import { ListBox, ListBoxItem } from "react-aria-components";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { useIsScroll } from "@/hooks/useIsScroll";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudAutoPause } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudAutoPause = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const autoPause = useAppSelector(state => state.readAloudSettings.autoPause);
  const isScroll = useIsScroll();
  const isFXL = useAppSelector(state => state.publication.isFXL);
  const dispatch = useAppDispatch();

  const readAloud = useNavigator().readAloud;

  const supportedValues = readAloud?.preferencesEditor?.autoPause.supportedValues ?? [];

  // In fixed layout, each resource is a page
  const items = supportedValues
    .filter((value) => !(isFXL && value === ReadAloudAutoPause.resource))
    .map((value) => ({
      id: value,
      label: value === ReadAloudAutoPause.resource || value === ReadAloudAutoPause.timelineItem
        ? t(`_pendingThoriumLocales.reader.playback.preferences.readAloud.autoPause.${ value }`)
        : t(`reader.playback.preferences.readAloud.autoPause.${ value }`)
    }));

  // There are no pages to pause at when scrolling
  const disabledKeys = isScroll ? [ReadAloudAutoPause.page] : [];

  const prefKey = getPreferenceKey(ThReadAloudKeys.autoPause, "readAloud");

  const updatePreference = useCallback(async (key: Key | null) => {
    if (!readAloud || !key) return;
    await readAloud.submitPreferences({ [prefKey]: key as ReadAloudAutoPause });
    dispatch(setReadAloudAutoPause(readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  return (
    <StatefulDropdown
      standalone={ standalone }
      label={ t("reader.playback.preferences.readAloud.autoPause.title") }
      selectedKey={ autoPause ?? readAloud?.getSetting(prefKey) ?? ReadAloudAutoPause.none }
      onSelectionChange={ updatePreference }
      isDisabled={ !readAloud || items.length === 0 }
      compounds={ {
        listbox: (
          <ListBox
            className={ settingsStyles.dropdownListbox }
            items={ items }
            disabledKeys={ disabledKeys }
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

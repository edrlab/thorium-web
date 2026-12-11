"use client";

import { Key, useCallback } from "react";

import { VerbosityPreset } from "@readium/navigator";
import { ThReadAloudKeys } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import settingsStyles from "../../../Settings/assets/styles/thorium-web.reader.settings.module.css";

import { StatefulDropdown } from "../../../Settings/StatefulDropdown";
import { ListBox, ListBoxItem } from "react-aria-components";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudVerbosity } from "@/lib/readAloudSettingsReducer";
import { useReadAloudVerbosity } from "../../Hooks/useReadAloudVerbosity";

export const StatefulReadAloudVerbosity = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const { verbosityKey, verbosity } = useReadAloudVerbosity();
  const dispatch = useAppDispatch();

  const readAloud = useNavigator().readAloud;

  // Custom tables aren't offered, the components of the subpanel set what verbosity doesn't cover
  const supportedValues = (readAloud?.preferencesEditor?.verbosity.supportedValues ?? [])
    .filter((value) => value !== "custom");

  const items = supportedValues.map((value) => ({
    id: value,
    label: t(`reader.playback.preferences.readAloud.verbosity.${ value }`)
  }));

  const prefKey = getPreferenceKey(ThReadAloudKeys.verbosity, "readAloud");

  const updatePreference = useCallback(async (key: Key | null) => {
    if (!readAloud || !key) return;
    await readAloud.submitPreferences({ [prefKey]: key as VerbosityPreset });
    dispatch(setReadAloudVerbosity({ key: verbosityKey, value: readAloud.getSetting(prefKey) }));
  }, [prefKey, readAloud, verbosityKey, dispatch]);

  return (
    <StatefulDropdown
      standalone={ standalone }
      label={ t("reader.playback.preferences.readAloud.verbosity.title") }
      selectedKey={ verbosity ?? readAloud?.getSetting(prefKey) ?? null }
      onSelectionChange={ updatePreference }
      isDisabled={ !readAloud || items.length === 0 }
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

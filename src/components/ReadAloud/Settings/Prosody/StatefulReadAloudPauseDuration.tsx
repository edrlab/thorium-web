"use client";

import { useCallback } from "react";

import { ThReadAloudKeys, ThSettingsRangeVariant } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulNumberField } from "../../../Settings/StatefulNumberField";
import { StatefulSlider } from "../../../Settings/StatefulSlider";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { usePlaceholder } from "../../../Settings/hooks/usePlaceholder";
import { useEffectiveRange } from "../../../Settings/hooks/useEffectiveRange";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudPauseDuration } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudPauseDuration = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { preferences } = useReadAloudPreferences();
  const { t } = useI18n();

  const config = preferences.settings.keys[ThReadAloudKeys.pauseDuration];

  const readAloud = useNavigator().readAloud;
  const pauseDuration = useAppSelector(state => state.readAloudSettings.pauseDuration);
  const dispatch = useAppDispatch();

  const { range } = useEffectiveRange(config.range, readAloud?.preferencesEditor?.pauseDuration?.supportedRange);

  const pauseDurationRangeConfig = {
    variant: config.variant,
    placeholder: config.placeholder,
    range,
    step: config.step
  };

  const placeholderText = usePlaceholder(pauseDurationRangeConfig.placeholder, pauseDurationRangeConfig.range, "number");

  const prefKey = getPreferenceKey(ThReadAloudKeys.pauseDuration, "readAloud");

  const updatePreference = useCallback(async (value: number | number[] | null) => {
    if (!readAloud) return;
    await readAloud.submitPreferences({
      [prefKey]: Array.isArray(value) ? value[0] : value
    });

    dispatch(setReadAloudPauseDuration(value === null ? null : readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  return (
    <>
    { pauseDurationRangeConfig.variant === ThSettingsRangeVariant.numberField
      ? <StatefulNumberField
        standalone={ standalone }
        label={ t("reader.playback.preferences.readAloud.pauseDuration") }
        placeholder={ placeholderText }
        defaultValue={ undefined }
        value={ pauseDuration ?? readAloud?.getSetting(prefKey) }
        onChange={ async(value) => await updatePreference(value as number) }
        onReset={ pauseDuration !== null ? async() => await updatePreference(null) : undefined }
        range={ pauseDurationRangeConfig.range }
        step={ pauseDurationRangeConfig.step }
        steppers={{
          decrementLabel: t("common.actions.decrease"),
          incrementLabel: t("common.actions.increase")
        }}
        isWheelDisabled={ true }
        isVirtualKeyboardDisabled={ true }
      />
      : <StatefulSlider
        standalone={ standalone }
        displayTicks={ pauseDurationRangeConfig.variant === ThSettingsRangeVariant.incrementedSlider }
        label={ t("reader.playback.preferences.readAloud.pauseDuration") }
        placeholder={ placeholderText }
        defaultValue={ undefined }
        value={ pauseDuration ?? readAloud?.getSetting(prefKey) }
        onChange={ async(value) => await updatePreference(value as number) }
        onReset={ pauseDuration !== null ? async() => await updatePreference(null) : undefined }
        range={ pauseDurationRangeConfig.range }
        step={ pauseDurationRangeConfig.step }
      />
    }
    </>
  )
}

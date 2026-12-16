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
import { setReadAloudPitch } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudPitch = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { preferences } = useReadAloudPreferences();
  const { t } = useI18n();

  const config = preferences.settings.keys[ThReadAloudKeys.pitch];

  const readAloud = useNavigator().readAloud;
  const pitch = useAppSelector(state => state.readAloudSettings.pitch);
  const voiceSupportsPitch = useAppSelector(state => state.readAloudPlayer.voiceControls.pitch);
  const dispatch = useAppDispatch();

  const { range } = useEffectiveRange(config.range, readAloud?.preferencesEditor?.pitch?.supportedRange);

  const pitchRangeConfig = {
    variant: config.variant,
    placeholder: config.placeholder,
    range,
    step: config.step
  };

  const placeholderText = usePlaceholder(pitchRangeConfig.placeholder, pitchRangeConfig.range, "number");

  const prefKey = getPreferenceKey(ThReadAloudKeys.pitch, "readAloud");

  const isDisabled = !readAloud || !voiceSupportsPitch;

  const updatePreference = useCallback(async (value: number | number[] | null) => {
    if (!readAloud) return;
    await readAloud.submitPreferences({
      [prefKey]: Array.isArray(value) ? value[0] : value
    });

    dispatch(setReadAloudPitch(value === null ? null : readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  return (
    <>
    { pitchRangeConfig.variant === ThSettingsRangeVariant.numberField
      ? <StatefulNumberField
        standalone={ standalone }
        label={ t("reader.playback.preferences.readAloud.pitch") }
        placeholder={ placeholderText }
        defaultValue={ undefined }
        value={ pitch ?? readAloud?.getSetting(prefKey) }
        onChange={ async(value) => await updatePreference(value as number) }
        onReset={ pitch !== null && !isDisabled ? async() => await updatePreference(null) : undefined }
        range={ pitchRangeConfig.range }
        step={ pitchRangeConfig.step }
        isDisabled={ isDisabled }
        steppers={{
          decrementLabel: t("common.actions.decrease"),
          incrementLabel: t("common.actions.increase")
        }}
        isWheelDisabled={ true }
        isVirtualKeyboardDisabled={ true }
      />
      : <StatefulSlider
        standalone={ standalone }
        displayTicks={ pitchRangeConfig.variant === ThSettingsRangeVariant.incrementedSlider }
        label={ t("reader.playback.preferences.readAloud.pitch") }
        placeholder={ placeholderText }
        defaultValue={ undefined }
        value={ pitch ?? readAloud?.getSetting(prefKey) }
        onChange={ async(value) => await updatePreference(value as number) }
        onReset={ pitch !== null && !isDisabled ? async() => await updatePreference(null) : undefined }
        range={ pitchRangeConfig.range }
        step={ pitchRangeConfig.step }
        isDisabled={ isDisabled }
      />
    }
    </>
  )
}

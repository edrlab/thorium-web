"use client";

import { useCallback } from "react";

import { ThReadAloudKeys, ThSettingsRangeVariant } from "@/preferences";
import { getPreferenceKey } from "../../../Settings/helpers/settingsKeyMapping";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulNumberField } from "../../../Settings/StatefulNumberField";
import { StatefulSlider } from "../../../Settings/StatefulSlider";
import { StatefulSliderWithPresets } from "../../../Settings/StatefulSliderWithPresets";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { usePlaceholder } from "../../../Settings/hooks/usePlaceholder";
import { useEffectiveRange } from "../../../Settings/hooks/useEffectiveRange";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setReadAloudRate } from "@/lib/readAloudSettingsReducer";

export const StatefulReadAloudRate = ({ standalone = true }: StatefulSettingsItemProps) => {
  const { preferences } = useReadAloudPreferences();
  const { t } = useI18n();

  const config = preferences.settings.keys[ThReadAloudKeys.rate];

  const readAloud = useNavigator().readAloud;
  const rate = useAppSelector(state => state.readAloudSettings.rate);
  const voiceSupportsRate = useAppSelector(state => state.readAloudPlayer.voiceControls.speed);
  const dispatch = useAppDispatch();

  const { range, presets } = useEffectiveRange(config.range, readAloud?.preferencesEditor?.rate?.supportedRange, config.presets);

  const rateRangeConfig = {
    variant: config.variant,
    placeholder: config.placeholder,
    range,
    step: config.step
  };

  const placeholderText = usePlaceholder(rateRangeConfig.placeholder, rateRangeConfig.range, "multiplier");

  const prefKey = getPreferenceKey(ThReadAloudKeys.rate, "readAloud");

  const isDisabled = !readAloud || !voiceSupportsRate;

  const updatePreference = useCallback(async (value: number | number[] | null) => {
    if (!readAloud) return;
    await readAloud.submitPreferences({
      [prefKey]: Array.isArray(value) ? value[0] : value
    });

    dispatch(setReadAloudRate(value === null ? null : readAloud.getSetting(prefKey)));
  }, [prefKey, readAloud, dispatch]);

  return (
    <>
    { rateRangeConfig.variant === ThSettingsRangeVariant.numberField
      ? <StatefulNumberField
        standalone={ standalone }
        label={ t("reader.playback.preferences.playbackRate.descriptive") }
        placeholder={ placeholderText }
        defaultValue={ undefined }
        value={ rate ?? readAloud?.getSetting(prefKey) }
        onChange={ async(value) => await updatePreference(value as number) }
        onReset={ rate !== null && !isDisabled ? async() => await updatePreference(null) : undefined }
        range={ rateRangeConfig.range }
        step={ rateRangeConfig.step }
        isDisabled={ isDisabled }
        steppers={{
          decrementLabel: t("common.actions.decrease"),
          incrementLabel: t("common.actions.increase")
        }}
        isWheelDisabled={ true }
        isVirtualKeyboardDisabled={ true }
      />
      : rateRangeConfig.variant === ThSettingsRangeVariant.sliderWithPresets
        ? <StatefulSliderWithPresets
          standalone={ standalone }
          label={ t("reader.playback.preferences.playbackRate.descriptive") }
          placeholder={ placeholderText }
          presets={ presets || [] }
          formatValue={ (v) => `${ v }×` }
          value={ rate ?? readAloud?.getSetting(prefKey) }
          onChange={ async(value) => await updatePreference(value as number) }
          onReset={ rate !== null && !isDisabled ? async() => await updatePreference(null) : undefined }
          range={ rateRangeConfig.range }
          step={ rateRangeConfig.step }
          isDisabled={ isDisabled }
        />
        : <StatefulSlider
          standalone={ standalone }
          displayTicks={ rateRangeConfig.variant === ThSettingsRangeVariant.incrementedSlider }
          label={ t("reader.playback.preferences.playbackRate.descriptive") }
          placeholder={ placeholderText }
          defaultValue={ undefined }
          value={ rate ?? readAloud?.getSetting(prefKey) }
          onChange={ async(value) => await updatePreference(value as number) }
          onReset={ rate !== null && !isDisabled ? async() => await updatePreference(null) : undefined }
          range={ rateRangeConfig.range }
          step={ rateRangeConfig.step }
          isDisabled={ isDisabled }
        />
    }
    </>
  )
}

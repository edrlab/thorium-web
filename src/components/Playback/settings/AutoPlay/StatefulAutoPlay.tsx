"use client";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulSwitch } from "../../../Settings/StatefulSwitch";

import { useI18n } from "@/i18n/useI18n";
import { useAutoPlaySetting } from "./hooks/useAutoPlaySetting";

export const StatefulAutoPlay = ({
  standalone = true
}: StatefulSettingsItemProps) => {
  const { t } = useI18n();
  const { autoPlay, setAutoPlay } = useAutoPlaySetting();

  return (
    <StatefulSwitch
      standalone={ standalone }
      heading={ t("reader.playback.preferences.autoPlay.title") }
      label={ t("reader.playback.preferences.autoPlay.label") }
      isSelected={ autoPlay }
      onChange={ setAutoPlay }
    />
  );
};

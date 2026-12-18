"use client";

import { useMemo } from "react";

import { ThReadAloudHighlightPresetKeys } from "@/preferences/models";

import NoneIcon from "./assets/icons/format_color_reset.svg";
import HighlighterIcon from "./assets/icons/ink_highlighter.svg";
import SentenceIcon from "./assets/icons/short_text.svg";
import WordIcon from "./assets/icons/match_word.svg";
import MaskIcon from "./assets/icons/filter_center_focus.svg";
import TuneIcon from "../../../Settings/Spacing/assets/icons/tune.svg";
import BookIcon from "../../../Epub/Settings/assets/icons/menu_book.svg";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulRadioGroup } from "../../../Settings/StatefulRadioGroup";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { useHighlightPresets } from "./hooks/useHighlightPresets";
import { useReadAloudMediaOverlay } from "../../Hooks/useReadAloudMediaOverlay";

import { useAppSelector } from "@/lib/hooks";

const iconMap = {
  [ThReadAloudHighlightPresetKeys.authored]: BookIcon,
  [ThReadAloudHighlightPresetKeys.none]: NoneIcon,
  [ThReadAloudHighlightPresetKeys.sentenceAndWord]: HighlighterIcon,
  [ThReadAloudHighlightPresetKeys.sentence]: SentenceIcon,
  [ThReadAloudHighlightPresetKeys.word]: WordIcon,
  [ThReadAloudHighlightPresetKeys.mask]: MaskIcon,
  [ThReadAloudHighlightPresetKeys.custom]: TuneIcon
};

export const StatefulReadAloudHighlightPresets = ({ standalone }: StatefulSettingsItemProps) => {
  const { t } = useI18n();

  const readAloud = useNavigator().readAloud;
  const currentVoiceHasBoundaries = useAppSelector(state => state.readAloudPlayer.voiceControls.boundary);
  const { isActive: readsMediaOverlay } = useReadAloudMediaOverlay();
  const { displayedPreset, presetKeys, requiresWordBoundaries, requiresMediaOverlay, applyPreset } = useHighlightPresets();

  const items = useMemo(() => {
    return presetKeys.map((key) => ({
      id: key,
      icon: iconMap[key],
      value: key,
      label: t(`reader.playback.preferences.readAloud.highlight.presets.${ key }`),
      isDisabled: !readAloud
        || (!currentVoiceHasBoundaries && requiresWordBoundaries(key))
        || (!readsMediaOverlay && requiresMediaOverlay(key))
    }));
  }, [presetKeys, readAloud, currentVoiceHasBoundaries, requiresWordBoundaries, readsMediaOverlay, requiresMediaOverlay, t]);

  if (items.length === 0) {
    return null;
  }

  return (
    <>
    <StatefulRadioGroup
      standalone={ standalone }
      label={ t("reader.playback.preferences.readAloud.highlight.presets.title") }
      orientation="horizontal"
      value={ displayedPreset }
      onChange={ async (val: string) => await applyPreset(val as ThReadAloudHighlightPresetKeys) }
      items={ items }
    />
    </>
  );
}

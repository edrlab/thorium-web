"use client";

import { useContext } from "react";

import TuneIcon from "../../../Actions/Settings/assets/icons/instant_mix.svg";

import { ThReadAloudActionKeys } from "@/preferences/models";
import { StatefulActionIcon } from "../../../Actions/Triggers/StatefulActionIcon";
import { StatefulOverflowMenuItem } from "../../../Actions/Triggers/StatefulOverflowMenuItem";
import { StatefulActionTriggerProps } from "../../../Actions/models/actions";
import { ThActionsTriggerVariant } from "@/core/Components/Actions/ThActionsBar";

import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { toggleActionOpen } from "@/lib/actionsReducer";
import { useActionsPreferences } from "@/preferences/hooks/useActionsPreferences";
import { ThReadAloudStandaloneContext } from "@/preferences/ThReadAloudStandaloneContext";

export const StatefulReadAloudSettingsTrigger = ({ ref, variant }: StatefulActionTriggerProps) => {
  const { t } = useI18n();
  const profile = useAppSelector(state => state.reader.profile);
  const { actionsKeys } = useActionsPreferences();
  // Standalone's are titled as the audio player's
  const isStandalone = useContext(ThReadAloudStandaloneContext);
  const label = isStandalone
    ? t("reader.playback.preferences.audio.title")
    : t("reader.playback.preferences.readAloud.title");

  const shortcut = actionsKeys[ThReadAloudActionKeys.settings]?.shortcut;

  const dispatch = useAppDispatch();

  const toggleOpen = () => {
    if (profile) {
      dispatch(toggleActionOpen({ key: ThReadAloudActionKeys.settings, profile }));
    }
  };

  if (variant === ThActionsTriggerVariant.menu) {
    return (
      <StatefulOverflowMenuItem
        label={ label }
        SVGIcon={ TuneIcon }
        shortcut={ shortcut ?? null }
        id={ ThReadAloudActionKeys.settings }
        onAction={ toggleOpen }
      />
    );
  }

  return (
    <StatefulActionIcon
      ref={ ref }
      aria-label={ label }
      tooltipLabel={ label }
      shortcut={ shortcut }
      placement="top"
      onPress={ toggleOpen }
    >
      <TuneIcon aria-hidden="true" focusable="false" />
    </StatefulActionIcon>
  );
};

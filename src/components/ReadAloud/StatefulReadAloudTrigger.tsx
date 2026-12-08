"use client";

import { ThActionsKeys } from "@/preferences/models";
import { StatefulActionTriggerProps } from "../Actions/models/actions";
import { ThActionsTriggerVariant } from "@/core/Components/Actions/ThActionsBar";

import ReadAloudIcon from "./assets/icons/text_to_speech.svg";

import { StatefulOverflowMenuItem } from "../Actions/Triggers/StatefulOverflowMenuItem";
import { StatefulActionIcon } from "../Actions/Triggers/StatefulActionIcon";

import { useActionsPreferences } from "@/preferences/hooks/useActionsPreferences";
import { useI18n } from "@/i18n/useI18n";

import { useReadAloudState } from "./Hooks/useReadAloudState";

export const StatefulReadAloudTrigger = ({ variant }: StatefulActionTriggerProps) => {
  const preferences = useActionsPreferences();
  const { t } = useI18n();
  const { isActive, setActive } = useReadAloudState();

  const label = isActive
    ? t("reader.actions.stopReadAloud.compact")
    : t("reader.actions.readAloud.compact");

  const toggle = () => {
    setActive(!isActive);
  };

  return(
    <>
    { (variant && variant === ThActionsTriggerVariant.menu)
      ? <StatefulOverflowMenuItem
          label={ label }
          SVGIcon={ ReadAloudIcon }
          shortcut={ preferences.actionsKeys[ThActionsKeys.readAloud].shortcut }
          id={ ThActionsKeys.readAloud }
          onAction={ toggle }
        />
      : <StatefulActionIcon
          visibility={ preferences.actionsKeys[ThActionsKeys.readAloud].visibility }
          aria-label={ label }
          placement="bottom"
          tooltipLabel={ label }
          shortcut={ preferences.actionsKeys[ThActionsKeys.readAloud].shortcut }
          onPress={ toggle }
        >
          <ReadAloudIcon aria-hidden="true" focusable="false" />
        </StatefulActionIcon>
    }
    </>
  )
}

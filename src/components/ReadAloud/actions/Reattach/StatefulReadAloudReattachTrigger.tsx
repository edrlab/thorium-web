"use client";

import UndoIcon from "./assets/icons/undo.svg";

import { ThReadAloudActionKeys } from "@/preferences/models";
import { StatefulActionIcon } from "../../../Actions/Triggers/StatefulActionIcon";
import { StatefulOverflowMenuItem } from "../../../Actions/Triggers/StatefulOverflowMenuItem";
import { StatefulActionTriggerProps } from "../../../Actions/models/actions";
import { ThActionsTriggerVariant } from "@/core/Components/Actions/ThActionsBar";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";

import { useAppSelector } from "@/lib/hooks";
import { useActionsPreferences } from "@/preferences/hooks/useActionsPreferences";

export const StatefulReadAloudReattachTrigger = ({ ref, variant }: StatefulActionTriggerProps) => {
  const { t } = useI18n();
  const { readAloud } = useNavigator();
  const isDetached = useAppSelector(state => state.readAloudPlayer.isDetached);
  const { actionsKeys } = useActionsPreferences();

  const shortcut = actionsKeys[ThReadAloudActionKeys.reattach]?.shortcut;

  const reattach = () => {
    readAloud?.reattach();
  };

  if (!readAloud || !isDetached) return null;

  if (variant === ThActionsTriggerVariant.menu) {
    return (
      <StatefulOverflowMenuItem
        label={ t("reader.actions.goToReadAloudPosition.compact") }
        SVGIcon={ UndoIcon }
        shortcut={ shortcut ?? null }
        id={ ThReadAloudActionKeys.reattach }
        onAction={ reattach }
      />
    );
  }

  return (
    <StatefulActionIcon
      ref={ ref }
      aria-label={ t("reader.actions.goToReadAloudPosition.descriptive") }
      tooltipLabel={ t("reader.actions.goToReadAloudPosition.descriptive") }
      shortcut={ shortcut }
      placement="top"
      onPress={ reattach }
    >
      <UndoIcon aria-hidden="true" focusable="false" />
    </StatefulActionIcon>
  );
};

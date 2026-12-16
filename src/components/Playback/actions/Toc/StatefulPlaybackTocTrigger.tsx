"use client";

import TocIcon from "@/components/Actions/Toc/assets/icons/toc.svg";

import { StatefulActionIcon } from "../../../Actions/Triggers/StatefulActionIcon";
import { StatefulActionTriggerProps } from "../../../Actions/models/actions";

import { useI18n } from "@/i18n/useI18n";
import { usePlaybackTocAction } from "./hooks/usePlaybackTocAction";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { toggleActionOpen } from "@/lib/actionsReducer";
import { useActionsPreferences } from "@/preferences/hooks/useActionsPreferences";

export interface StatefulPlaybackTocTriggerProps extends StatefulActionTriggerProps {
  className: string;
}

export const StatefulPlaybackTocTrigger = ({ ref, className }: StatefulPlaybackTocTriggerProps) => {
  const { t } = useI18n();
  const profile = useAppSelector(state => state.reader.profile);
  const { actionsKeys } = useActionsPreferences();
  const { actionKey, isDisabled } = usePlaybackTocAction();

  const shortcut = actionsKeys[actionKey]?.shortcut;

  const dispatch = useAppDispatch();

  return (
    <StatefulActionIcon
      ref={ ref }
      aria-label={ t("reader.tableOfContents.title") }
      tooltipLabel={ t("reader.tableOfContents.title") }
      shortcut={ shortcut }
      placement="top"
      onPress={ () => {
        if (profile) {
          dispatch(toggleActionOpen({ key: actionKey, profile }));
        }
      } }
      isDisabled={ isDisabled }
      className={ className }
    >
      <TocIcon aria-hidden="true" focusable="false" />
    </StatefulActionIcon>
  );
};

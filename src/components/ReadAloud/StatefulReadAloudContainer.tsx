"use client";

import { useCallback, useEffect } from "react";

import { ThActionsKeys, ThDockingKeys, ThSheetTypes } from "@/preferences/models";
import { StatefulActionContainerProps } from "../Actions/models/actions";

import readerSharedUI from "../assets/styles/thorium-web.button.module.css";
import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import CollapseIcon from "./assets/icons/expand_more.svg";

import { StatefulSheetWrapper } from "../Sheets/StatefulSheetWrapper";
import { StatefulActionIcon } from "../Actions/Triggers/StatefulActionIcon";
import { StatefulReadAloudPlayer } from "./StatefulReadAloudPlayer";

import { useDocking } from "../Docking/hooks/useDocking";
import { useReadAloudState } from "./Hooks/useReadAloudState";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setActionOpen } from "@/lib/actionsReducer";

import { PLAY_PAUSE_ID } from "./helpers/playPauseId";

import classNames from "classnames";

export const StatefulReadAloudContainer = ({ triggerRef }: StatefulActionContainerProps) => {
  const { t } = useI18n();

  const profile = useAppSelector(state => state.reader.profile);
  const actionState = useAppSelector(state => profile ? state.actions.keys[profile][ThActionsKeys.readAloud] : undefined);
  const dispatch = useAppDispatch();
  const { isActive, isExpanded, setActive } = useReadAloudState();
  const docking = useDocking(ThActionsKeys.readAloud, { canDock: isActive && isExpanded });
  const sheetType = docking.sheetType;
  const isDialogSheet = sheetType === ThSheetTypes.modal || sheetType === ThSheetTypes.fullscreen;

  const setOpen = useCallback((value: boolean) => {
    if (profile) {
      dispatch(setActionOpen({ key: ThActionsKeys.readAloud, isOpen: value, profile }));
    }
  }, [dispatch, profile]);

  // Since React Aria components intercept keys and do not continue propagation
  // we have to handle the escape key in capture phase
  useEffect(() => {
    if (actionState?.isOpen && (!actionState?.docking || actionState?.docking === ThDockingKeys.transient)) {
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;

        // Sheets opened from the player are portaled outside it and close on their own
        const sheet = document.getElementById(ThActionsKeys.readAloud);
        const target = event.target as Node;
        if (sheet && target !== document.body && !sheet.contains(target)) return;

        setOpen(false);
      };

      document.addEventListener("keydown", handleEscape, true);

      return () => {
        document.removeEventListener("keydown", handleEscape, true);
      };
    }
  }, [actionState, setOpen]);

  return (
    <StatefulSheetWrapper
      sheetType={ sheetType }
      sheetProps={ {
        id: ThActionsKeys.readAloud,
        triggerRef: triggerRef,
        heading: t("reader.actions.readAloud.compact"),
        className: classNames(readAloudStyles.readAloudSheet, isDialogSheet && readAloudStyles.readAloudDialogSheet),
        placement: "bottom",
        isOpen: actionState?.isOpen || false,
        onOpenChange: setOpen,
        onClosePress: () => setActive(false),
        closeLabel: t("reader.actions.stopReadAloud.compact"),
        docker: docking.getDocker(),
        focusSelector: `#${ PLAY_PAUSE_ID }`,
        headerActions: (
          <StatefulActionIcon
            className={ readerSharedUI.dockerButton }
            aria-label={ t("reader.playback.actions.collapsePlayer.descriptive") }
            tooltipLabel={ t("reader.playback.actions.collapsePlayer.descriptive") }
            placement="bottom"
            onPress={ () => setOpen(false) }
          >
            <CollapseIcon aria-hidden="true" focusable="false" />
          </StatefulActionIcon>
        )
      } }
    >
      <StatefulReadAloudPlayer />
    </StatefulSheetWrapper>
  );
};

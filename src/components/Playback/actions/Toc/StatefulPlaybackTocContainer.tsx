"use client";

import { useCallback, useEffect } from "react";

import { ThSheetTypes } from "@/preferences/models";

import { useTocContent } from "@/components/Actions/Toc/useTocContent";
import { TocContent } from "@/components/Actions/Toc/TocContent";

import { StatefulSheetWrapper } from "@/components/Sheets/StatefulSheetWrapper";
import { StatefulActionContainerProps } from "../../../Actions/models/actions";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { isActiveElement } from "@/core/Helpers/focusUtilities";
import { useDocking } from "../../../Docking/hooks/useDocking";
import { usePlaybackTocAction } from "./hooks/usePlaybackTocAction";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setActionOpen } from "@/lib/actionsReducer";
import { setTocEntry } from "@/lib/publicationReducer";
import { findTocItemById } from "@/helpers/buildTocTree";
import { setImmersive, setUserNavigated } from "@/lib/readerReducer";

import { Selection } from "react-aria-components";

export const StatefulPlaybackTocContainer = ({ triggerRef }: StatefulActionContainerProps) => {
  const { t } = useI18n();
  const profile = useAppSelector(state => state.reader.profile);
  const { actionKey, goToEntry } = usePlaybackTocAction();
  const { hasVisual } = useNavigator();
  const dispatch = useAppDispatch();

  const isOpen = useAppSelector(state => profile ? state.actions.keys[profile][actionKey]?.isOpen ?? false : false);
  const toc = useAppSelector(state => state.publication.toc);
  const tocEntry = toc?.currentEntry ?? undefined;
  const tocEntryId = tocEntry?.id;
  const tocTree = toc?.tree;

  const isRTL = useAppSelector(state => state.publication.isRTL);

  const docking = useDocking(actionKey);
  const sheetType = docking.sheetType;

  const setOpen = useCallback((value: boolean) => {
    if (profile) {
      dispatch(setActionOpen({ key: actionKey, isOpen: value, profile }));
    }
  }, [dispatch, profile, actionKey]);

  const { expandedKeys, setExpandedKeys, filterValue, setFilterValue, displayedTocTree, treeRef, searchInputRef } =
    useTocContent({ isOpen, tocTree, tocEntry: tocEntryId });

  useEffect(() => {
    if (isOpen) {
      const handleEscape = (event: KeyboardEvent) => {
        if ((!isActiveElement(searchInputRef.current) && !filterValue) && event.key === "Escape") {
          setOpen(false);
        }
      };
      document.addEventListener("keydown", handleEscape, true);
      return () => document.removeEventListener("keydown", handleEscape, true);
    }
  }, [isOpen, filterValue, searchInputRef, setOpen]);

  const handleAction = (keys: Selection) => {
    if (keys === "all" || !keys || keys.size === 0) return;
    const key = [...keys][0] as string;
    const matched = findTocItemById(tocTree || [], key);

    if (!matched) return;

    const cb = isOpen && (sheetType === ThSheetTypes.dockedStart || sheetType === ThSheetTypes.dockedEnd)
      ? () => {
          dispatch(setTocEntry(matched));
          if (hasVisual) {
            dispatch(setImmersive(true));
            dispatch(setUserNavigated(true));
          }
        }
      : () => {
          dispatch(setTocEntry(matched));
          if (hasVisual) {
            dispatch(setImmersive(true));
            dispatch(setUserNavigated(true));
          }
          setOpen(false);
        };

    goToEntry(matched.href, cb);
  };

  return (
    <StatefulSheetWrapper
      sheetType={ sheetType }
      sheetProps={ {
        id: actionKey,
        triggerRef,
        heading: t("reader.tableOfContents.title"),
        className: "",
        isOpen,
        onOpenChange: setOpen,
        onClosePress: () => setOpen(false),
        docker: docking.getDocker(),
        resetFocus: tocEntryId,
        focusWithinRef: treeRef,
      } }
    >
      <TocContent
        filterValue={ filterValue }
        onFilterChange={ setFilterValue }
        displayedTocTree={ displayedTocTree }
        tocTree={ tocTree }
        tocEntry={ tocEntryId }
        expandedKeys={ expandedKeys }
        onExpandedChange={ setExpandedKeys }
        onSelectionChange={ handleAction }
        isRTL={ isRTL }
        treeRef={ treeRef }
        searchInputRef={ searchInputRef }
      />
    </StatefulSheetWrapper>
  );
};

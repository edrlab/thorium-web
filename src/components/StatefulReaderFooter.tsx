"use client";

import { useCallback, useEffect, useRef } from "react";

import readerStyles from "./assets/styles/thorium-web.reader.app.module.css";
import readerPaginationStyles from "./assets/styles/thorium-web.reader.pagination.module.css";
import readAloudStyles from "./ReadAloud/assets/styles/thorium-web.readAloud.module.css";

import { ThActionsKeys, ThBreakpoints, ThLayoutUI, ThFormatPref, ThProgressionFormat, ThNavigationAffordance, defaultReadAloudAction } from "@/preferences/models";

import { ThFooter } from "@/core/Components/Reader/ThFooter";
import { StatefulReaderProgression } from "./StatefulReaderProgression";
import { ThInteractiveOverlay } from "../core/Components/Reader/ThInteractiveOverlay";
import { StatefulReaderPagination } from "./StatefulReaderPagination";
import { ThPaginationLinkProps } from "@/core/Components/Reader/ThPagination";
import { StatefulReadAloudMiniPlayer } from "./ReadAloud/StatefulReadAloudMiniPlayer";
import { StatefulReadAloudMiniPlayerProgression } from "./ReadAloud/StatefulReadAloudMiniPlayerProgression";

import { Link, Publication } from "@readium/shared";

import { useNavigator } from "@/core/Navigator";
import { FocusScope, useFocusWithin, useLocale } from "react-aria";
import { useI18n } from "@/i18n/useI18n";
import { usePreferences } from "@/preferences/hooks/usePreferences";

import { setHovering } from "@/lib/readerReducer";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { useIsScroll, useIsPageBased } from "@/hooks";
import { useAdjacentReadingOrderItems } from "./hooks/useAdjacentReadingOrderItems";
import { useReadAloudState } from "./ReadAloud/Hooks/useReadAloudState";

import classNames from "classnames";

export const StatefulReaderFooter = ({
  layout,
  publication,
  progressionFormatPref,
  progressionFormatFallback
}: {
  layout: ThLayoutUI;
  publication: Publication;
  progressionFormatPref?: ThFormatPref<ThProgressionFormat | ThProgressionFormat[]>;
  progressionFormatFallback: ThProgressionFormat | ThProgressionFormat[];
}) => {
  const { t } = useI18n();
  const { direction } = useLocale();
  const footerRef = useRef<HTMLDivElement>(null);
  const miniPlayerContainerRef = useRef<HTMLDivElement>(null);
  const miniPlayerRef = useRef<HTMLElement>(null);
  const miniPlayerActionsRef = useRef<HTMLDivElement>(null);
  const isImmersive = useAppSelector(state => state.reader.isImmersive);
  const isHovering = useAppSelector(state => state.reader.isHovering);
  const hasScrollAffordance = useAppSelector(state => state.reader.hasScrollAffordance);
  const isRTL = useAppSelector(state => state.publication.isRTL);
  const isScroll = useIsScroll();
  const isPageBased = useIsPageBased();
  const breakpoint = useAppSelector(state => state.theming.containerBreakpoint);
  const reducedMotion = useAppSelector(state => state.theming.prefersReducedMotion);
  const adjacentTimelineItems = useAppSelector(state => state.publication.adjacentTimelineItems);
  // Read-aloud state is global, so it is ignored in profiles that don't implement read aloud
  const isReadAloudProfile = useAppSelector(state => state.reader.profile !== "divina");
  const isNavigationLocked = useAppSelector(state => state.readAloudPlayer.isNavigationLocked) && isReadAloudProfile;
  const { previous: previousReadingOrderItem, next: nextReadingOrderItem } = useAdjacentReadingOrderItems(publication.readingOrder);
  const { preferences } = usePreferences();
  const affordance = preferences.affordances.scroll.affordance;
  const { isActive: isReadAloudActive, isExpanded: isReadAloudExpanded } = useReadAloudState();
  const showReadAloud = isReadAloudProfile && isReadAloudActive && !isReadAloudExpanded;
  const showMiniPlayerProgression = (preferences.actions.keys[ThActionsKeys.readAloud]?.miniPlayer ?? defaultReadAloudAction.miniPlayer).progression;

  const dispatch = useAppDispatch();

  const { focusWithinProps } = useFocusWithin({
    onFocusWithin() {
      dispatch(setHovering(true));
    },
    onBlurWithin() {
      dispatch(setHovering(false));
    }
  });

  const setHover = () => {
    if (!hasScrollAffordance) {
      dispatch(setHovering(true));
    }
  };

  const removeHover = () => {
    if (!hasScrollAffordance) {
      dispatch(setHovering(false));
    }
  };

  const { goLink } = useNavigator().unified;

  const buildNode = useCallback((
    title: string | undefined,
    compactKey: string,
    descriptiveKey: string
  ) => {
    return breakpoint !== ThBreakpoints.compact && breakpoint !== ThBreakpoints.medium ? (
      <>
        <span className={ readerStyles.srOnly }>{ t(descriptiveKey) }</span>
        <span className={ readerPaginationStyles.label }>{ title || t(compactKey) }</span>
      </>
    ) : (
      <span className={ readerPaginationStyles.label }>{ t(compactKey) }</span>
    );
  }, [t, breakpoint]);

  const updateLinks = useCallback(() => {
    const previous = affordance === ThNavigationAffordance.readingOrder
      ? previousReadingOrderItem
      : adjacentTimelineItems.previous;

    const next = affordance === ThNavigationAffordance.readingOrder
      ? nextReadingOrderItem
      : adjacentTimelineItems.next;

    const previousLink: ThPaginationLinkProps | undefined = previous ? {
      node: buildNode(
        previous.title,
        isPageBased ? "reader.actions.goToPreviousPage.compact" : "reader.actions.goToPreviousChapter.compact",
        isPageBased ? "reader.actions.goToPreviousPage.descriptive" : "reader.actions.goToPreviousChapter.descriptive"
      ),
      onPress: () => goLink(new Link({ href: previous.href }), !reducedMotion, () => {})
    } : undefined;

    const nextLink: ThPaginationLinkProps | undefined = next ? {
      node: buildNode(
        next.title,
        isPageBased ? "reader.actions.goToNextPage.compact" : "reader.actions.goToNextChapter.compact",
        isPageBased ? "reader.actions.goToNextPage.descriptive" : "reader.actions.goToNextChapter.descriptive"
      ),
      onPress: () => goLink(new Link({ href: next.href }), !reducedMotion, () => {})
    } : undefined;

    return isRTL
      ? { left: nextLink, right: previousLink }
      : { left: previousLink, right: nextLink };
  }, [
    goLink,
    buildNode,
    affordance,
    adjacentTimelineItems,
    previousReadingOrderItem,
    nextReadingOrderItem,
    reducedMotion,
    isPageBased,
    isRTL
  ]);

  useEffect(() => {
    // Blur any focused element when entering immersive mode
    // The mini player stays visible in immersive mode, so it keeps focus
    if (isImmersive && !showReadAloud) {
      const focusElement = document.activeElement;
      if (focusElement && footerRef.current?.contains(focusElement)) {
        (focusElement as HTMLElement).blur();
      }
    }
  }, [isImmersive, showReadAloud]);

  return(
    <>
    <ThInteractiveOverlay
      className={ classNames(readerStyles.barOverlay, readerStyles.footerOverlay) }
      isActive={ layout === ThLayoutUI.layered && isImmersive && !isHovering && !showReadAloud }
      onMouseEnter={ setHover }
      onMouseLeave={ removeHover }
    />

    <ThFooter
      ref={ footerRef }
      className={ classNames(readerStyles.bottomBar, showReadAloud && readAloudStyles.pinnedBottomBar) }
      aria-label={ t("reader.app.footer.label") }
      onMouseEnter={ setHover }
      onMouseLeave={ removeHover }
      { ...focusWithinProps }
    >
      { showReadAloud
        ? <div ref={ miniPlayerContainerRef } className={ readAloudStyles.miniPlayerContainer }>
            <FocusScope restoreFocus={ true }>
              <StatefulReadAloudMiniPlayer ref={ miniPlayerRef } playerActionsRef={ miniPlayerActionsRef } />
            </FocusScope>
            { showMiniPlayerProgression && (
              <StatefulReadAloudMiniPlayerProgression
                containerRef={ miniPlayerContainerRef }
                miniPlayerRef={ miniPlayerRef }
                playerActionsRef={ miniPlayerActionsRef }
                formatPref={ progressionFormatPref }
                fallbackVariant={ progressionFormatFallback }
              />
            ) }
          </div>
        : (isScroll)
        ? <StatefulReaderPagination
            aria-label={ t("reader.navigation.scroll.wrapper") }
            links={ updateLinks() }
            dir={ direction }
            compounds={ {
              listItem: {
                className: readerPaginationStyles.listItem
              },
              leftButton: {
                className: readerPaginationStyles.leftButton,
                preventFocusOnPress: true,
                isDisabled: isNavigationLocked
              },
              rightButton: {
                className: readerPaginationStyles.rightButton,
                preventFocusOnPress: true,
                isDisabled: isNavigationLocked
              }
            } }
          >
            <StatefulReaderProgression
              className={ readerPaginationStyles.progression }
              formatPref={ progressionFormatPref }
              fallbackVariant={ progressionFormatFallback }
            />
          </StatefulReaderPagination>
        : <StatefulReaderProgression
            formatPref={ progressionFormatPref }
            fallbackVariant={ progressionFormatFallback }
          /> }
    </ThFooter>
    </>
  )
}

"use client";

import SkipPreviousIcon from "../Playback/controls/assets/icons/skip_previous.svg";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { Link } from "@readium/shared";
import { ThNavigationAffordance } from "@/preferences/models";

import { StatefulActionIcon } from "../Actions/Triggers/StatefulActionIcon";

import { useNavigator } from "@/core/Navigator";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useI18n } from "@/i18n/useI18n";
import { getAdjacentTocItems } from "../hooks/useAdjacentTocItems";

import { useAppSelector } from "@/lib/hooks";

export const StatefulReadAloudPreviousButton = ({ isDisabled }: { isDisabled?: boolean }) => {
  const { t } = useI18n();
  const { preferences } = useReadAloudPreferences();
  const { readAloud } = useNavigator();
  const navigation = useAppSelector(state => state.readAloudPlayer.navigation);
  const tocTree = useAppSelector(state => state.publication.toc?.tree);

  const affordance = preferences.affordances.previous;
  const isTimeline = affordance === ThNavigationAffordance.timeline;
  const isToc = affordance === ThNavigationAffordance.toc;

  const previousItem = isToc
    ? getAdjacentTocItems(tocTree, navigation.tocEntryHref).previous
    : isTimeline
      ? navigation.adjacentTimelineItems.previous
      : navigation.adjacentReadingOrderItems.previous;

  const label = (isTimeline || isToc) && previousItem?.title
    ? previousItem.title
    : t("reader.actions.goToPreviousResource.descriptive");

  const handlePress = () => previousItem && readAloud?.play(new Link({ href: previousItem.href }).locator);

  return (
    <StatefulActionIcon
      onPress={ handlePress }
      isDisabled={ isDisabled || !previousItem }
      aria-label={ label }
      tooltipLabel={ label }
      className={ readAloudStyles.previousButton }
    >
      <SkipPreviousIcon aria-hidden="true" focusable="false" />
    </StatefulActionIcon>
  );
};

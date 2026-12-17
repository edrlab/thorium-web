"use client";

import SkipNextIcon from "../Playback/controls/assets/icons/skip_next.svg";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { Link } from "@readium/shared";
import { ThNavigationAffordance } from "@/preferences/models";

import { StatefulActionIcon } from "../Actions/Triggers/StatefulActionIcon";

import { useNavigator } from "@/core/Navigator";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useI18n } from "@/i18n/useI18n";
import { getAdjacentTocItems } from "../hooks/useAdjacentTocItems";

import { useAppSelector } from "@/lib/hooks";

export const StatefulReadAloudNextButton = ({ isDisabled }: { isDisabled?: boolean }) => {
  const { t } = useI18n();
  const { preferences } = useReadAloudPreferences();
  const { readAloud } = useNavigator();
  const navigation = useAppSelector(state => state.readAloudPlayer.navigation);
  const tocTree = useAppSelector(state => state.publication.toc?.tree);

  const affordance = preferences.affordances.next;
  const isTimeline = affordance === ThNavigationAffordance.timeline;
  const isToc = affordance === ThNavigationAffordance.toc;

  const nextItem = isToc
    ? getAdjacentTocItems(tocTree, navigation.tocEntryHref).next
    : isTimeline
      ? navigation.adjacentTimelineItems.next
      : navigation.adjacentReadingOrderItems.next;

  const label = (isTimeline || isToc) && nextItem?.title
    ? nextItem.title
    : t("reader.actions.goToNextResource.descriptive");

  const handlePress = () => nextItem && readAloud?.play(new Link({ href: nextItem.href }).locator);

  return (
    <StatefulActionIcon
      onPress={ handlePress }
      isDisabled={ isDisabled || !nextItem }
      aria-label={ label }
      tooltipLabel={ label }
      className={ readAloudStyles.nextButton }
    >
      <SkipNextIcon aria-hidden="true" focusable="false" />
    </StatefulActionIcon>
  );
};

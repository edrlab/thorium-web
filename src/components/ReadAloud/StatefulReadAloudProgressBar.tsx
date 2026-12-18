"use client";

import React, { useCallback, useMemo, useState } from "react";

import { Locator, LocatorLocations, Publication } from "@readium/shared";

import readAloudProgressBarStyles from "./assets/styles/thorium-web.readAloudProgressBar.module.css";

import { ThReadAloudProgressBarVariant } from "@/preferences/models";

import { ThPlaybackProgress } from "@/core/Components/Playback/ThPlaybackProgress";

import { useNavigator } from "@/core/Navigator";
import { useI18n } from "@/i18n/useI18n";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useSharedPreferences } from "@/preferences/hooks/useSharedPreferences";

import { useAppSelector } from "@/lib/hooks";

const range = { min: 0, max: 100 };

// Covers the resource being read, as the audio progress bar covers its track, by the progression
// each engine reports: positions don't measure what speech or media overlays read
export const StatefulReadAloudProgressBar = ({
  publication,
  locator
}: {
  publication: Publication;
  locator?: Locator | null;
}) => {
  const { t } = useI18n();
  const { preferences } = useReadAloudPreferences();
  const { theming } = useSharedPreferences();
  const { readAloud } = useNavigator();

  const chapter = useAppSelector(state => state.readAloudPlayer.navigation.chapter);

  const href = locator?.href.split("#")[0] ?? publication.readingOrder.items[0]?.href;

  const value = Math.round((locator?.locations.progression ?? 0) * 100);

  // The resource's sections the timeline can place
  const sections = useMemo(() => {
    if (!href) return [];
    return publication.timeline.segmentsForHref(href).flatMap((item) => {
      return item.scroll !== undefined
        ? [{ title: item.title, value: Math.round(item.scroll * 100) }]
        : [];
    });
  }, [publication, href]);

  const segments = useMemo(() => {
    if (preferences.standalone.theming.layout.progressBar.variant !== ThReadAloudProgressBarVariant.segmented) return [];
    return sections.map((section) => ({
      title: section.title,
      timestamp: section.value,
      percentage: section.value
    }));
  }, [preferences.standalone.theming.layout.progressBar.variant, sections]);

  const resourceTitle = useMemo(() => {
    return href ? publication.timeline.segmentsForHref(href)[0]?.title : undefined;
  }, [publication, href]);

  const [hoverLabel, setHoverLabel] = useState<string | undefined>(undefined);

  const handleHoverProgression = useCallback((x: number | null) => {
    if (x === null) {
      setHoverLabel(undefined);
      return;
    }
    setHoverLabel(sections.findLast(section => section.value <= x * 100)?.title ?? resourceTitle);
  }, [sections, resourceTitle]);

  const formatDescription = useCallback((v: number) => t("reader.progression.percentage", { percentage: v }), [t]);

  const handleSeek = useCallback((v: number) => {
    const link = href ? publication.readingOrder.findWithHref(href) : undefined;
    const target = link?.locator.copyWithLocations(new LocatorLocations({ progression: v / 100 }));
    if (target) readAloud?.go(target);
  }, [href, publication, readAloud]);

  return (
    <ThPlaybackProgress
      value={ value }
      minValue={ range.min }
      maxValue={ range.max }
      onSeek={ handleSeek }
      formatDescription={ formatDescription }
      // Read aloud only moves once it reads from there, so any change ends the drag
      seekTolerance={ Infinity }
      isDisabled={ !readAloud }
      hoverLabel={ hoverLabel }
      onHoverProgression={ handleHoverProgression }
      segments={ segments }
      currentChapter={ chapter || "​" } // Zero-width space to prevent shift
      compounds={{
        wrapper: {
          className: readAloudProgressBarStyles.wrapper,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Escape") (document.activeElement as HTMLElement)?.blur();
          }
        },
        current: {
          className: readAloudProgressBarStyles.current
        },
        slider: {
          className: readAloudProgressBarStyles.slider,
          "aria-label": t("audio.player.progress")
        },
        track: {
          className: readAloudProgressBarStyles.track
        },
        thumb: {
          className: readAloudProgressBarStyles.thumb
        },
        fragmentTick: {
          className: readAloudProgressBarStyles.tick
        },
        tooltip: {
          className: readAloudProgressBarStyles.tooltip,
          offset: theming.icon.tooltipOffset
        }
      }}
    />
  );
};

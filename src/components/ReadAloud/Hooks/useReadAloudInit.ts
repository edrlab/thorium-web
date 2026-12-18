"use client";

import { useContext, useEffect, useMemo, useRef } from "react";

import { Link, Locator, Publication, TimelineItem } from "@readium/shared";
import {
  getVoiceId,
  IReadAloudDefaults,
  MediaOverlays,
  PublicationGuidedNavigationProvider,
  ReadAloudListeners,
  ReadAloudState,
  ReadiumSpeechPlaybackEngine,
  ReadiumSpeechVoice
} from "@readium/navigator";

import { ReadAloudConfig } from "@/components/Reader/StatefulReaderWrapper";

import { ReadAloudNavigatorLoadProps, useReadAloudNavigator } from "@/core/Hooks/ReadAloud/useReadAloudNavigator";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { ThReadAloudStandaloneContext } from "@/preferences/ThReadAloudStandaloneContext";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  emptyNavigation,
  ReadAloudNavigationState,
  resetReadAloudPlayer,
  setReadAloudAnyVoiceHasBoundaries,
  setReadAloudDetached,
  setReadAloudNavigationLocked,
  setReadAloudNavigation,
  setReadAloudRemotePlaybackState,
  setReadAloudNavigatorVoice,
  setReadAloudSleepTimer,
  setReadAloudStatus,
  setReadAloudVoiceControls,
  setReadAloudWaiting
} from "@/lib/readAloudPlayerReducer";
import { useReadAloudState } from "./useReadAloudState";
import { useReadAloudStatelessCache } from "./useReadAloudStatelessCache";
import { useReadAloudLanguage } from "./useReadAloudLanguage";
import { useReadAloudMediaOverlay } from "./useReadAloudMediaOverlay";
import { useReadAloudVerbosity } from "./useReadAloudVerbosity";
import { getAdjacentTimelineItems } from "@/core/Hooks/useTimelineAdjacency";
import { resolveChapterTitle } from "@/helpers/timelineFallback";
import { isWebKit } from "@/helpers/browser";
import { useSleepTimerCountdown } from "../../Playback/actions/SleepTimer/hooks/useSleepTimerCountdown";
import { getPlaybackAutoPause } from "../../Playback/helpers/getPlaybackAutoPause";
import { getMainVoiceId } from "../helpers/getMainVoiceId";
import { getVoiceControls, mediaOverlayControls } from "../helpers/getVoiceControls";
import { readAloudDefaults } from "../helpers/readAloudDefaults";
import { getStoredVoices, toVoicePreference } from "../helpers/voicePreference";
import { useHighlightPresets } from "../Settings/Highlight/hooks/useHighlightPresets";
import { useProsodyPresets } from "../Settings/Prosody/hooks/useProsodyPresets";

const toReadingOrderRef = (link: Link | undefined) => link ? { title: link.title, href: link.href } : null;

// The publication's timeline, as read aloud's: a navigator's can follow what it displays
const navigationOf = (publication: Publication, item: TimelineItem | undefined): ReadAloudNavigationState => {
  const timeline = publication.timeline;
  const href = item ? timeline.linkFor(item)?.href : undefined;
  if (!item || !href) return emptyNavigation;

  const readingOrder = publication.readingOrder.items;
  const index = readingOrder.findIndex(link => link.href === href.split("#")[0]);

  return {
    chapter: resolveChapterTitle(timeline, item) ?? null,
    tocEntryHref: timeline.tocEntryFor(item)?.link.href ?? null,
    adjacentTimelineItems: getAdjacentTimelineItems(timeline, item),
    adjacentReadingOrderItems: index < 0
      ? { previous: null, next: null }
      : { previous: toReadingOrderRef(readingOrder[index - 1]), next: toReadingOrderRef(readingOrder[index + 1]) }
  };
};

interface UseReadAloudInitProps {
  navigatorReady: boolean;
  config?: ReadAloudConfig;
  getNavigator: () => ReadAloudNavigatorLoadProps["navigator"] | null;
  positionChanged?: (locator: Locator) => void;
}

// Other profiles set their navigator's listeners in their Stateful component. Read aloud's navigator is loaded by three hosts,
// the EPUB and WebPub readers and standalone, so loading it and its listeners live here. Standalone's differences come from ThReadAloudStandaloneContext.
export const useReadAloudInit = ({
  navigatorReady,
  config,
  getNavigator,
  positionChanged
}: UseReadAloudInitProps) => {
  const { isActive, setActive } = useReadAloudState();
  const dispatch = useAppDispatch();

  const isFXL = useAppSelector(state => state.publication.isFXL);
  const hasMediaOverlays = useAppSelector(state => state.publication.hasMediaOverlays);
  const positionsList = useAppSelector(state => state.publication.positionsList);

  const format = useAppSelector(state => state.readAloudSettings.format);
  const interruptions = useAppSelector(state => state.readAloudSettings.interruptions);
  const keepCentered = useAppSelector(state => state.readAloudSettings.keepCentered);
  const { verbosity, verbosityKey } = useReadAloudVerbosity();
  const language = useAppSelector(state => state.readAloudSettings.language);
  const segmentation = useAppSelector(state => state.readAloudSettings.segmentation);
  const pauseDuration = useAppSelector(state => state.readAloudSettings.pauseDuration);
  const autoPause = useAppSelector(state => state.readAloudSettings.autoPause);
  const autoPlay = useAppSelector(state => state.readAloudSettings.standaloneAutoPlay);
  const previousStep = useAppSelector(state => state.readAloudSettings.previousStep);
  const nextStep = useAppSelector(state => state.readAloudSettings.nextStep);
  const sleepOnTrackEnd = useAppSelector(state => state.readAloudPlayer.sleepTimer.onTrackEnd);
  const sleepOnFragmentEnd = useAppSelector(state => state.readAloudPlayer.sleepTimer.onFragmentEnd);
  const rate = useAppSelector(state => state.readAloudSettings.rate);
  const pitch = useAppSelector(state => state.readAloudSettings.pitch);
  const volume = useAppSelector(state => state.readAloudSettings.volume);
  const utteranceStyle = useAppSelector(state => state.readAloudSettings.utteranceStyle);
  const wordStyle = useAppSelector(state => state.readAloudSettings.wordStyle);
  const storedVoices = useAppSelector(state => state.readAloudSettings.voice);
  const languageOverride = useAppSelector(state => state.readAloudSettings.languageOverride);
  const mediaOverlay = useAppSelector(state => state.readAloudSettings.mediaOverlay);
  const { classNames } = useReadAloudMediaOverlay();
  const enableMediaSession = useAppSelector(state => state.readAloudSettings.enableMediaSession);
  const voiceControls = useAppSelector(state => state.readAloudPlayer.voiceControls);
  // Voices are stored per language, which comes with the metadata
  const hasMetadata = useAppSelector(state => state.readAloudPlayer.metadata !== null);
  const publicationLanguage = useReadAloudLanguage();
  const voice = useMemo(() => toVoicePreference(getStoredVoices(storedVoices), publicationLanguage), [storedVoices, publicationLanguage]);

  const cache = useReadAloudStatelessCache(
    format,
    interruptions,
    keepCentered,
    verbosity,
    language,
    segmentation,
    pauseDuration,
    autoPause,
    previousStep,
    nextStep,
    rate,
    pitch,
    volume,
    utteranceStyle,
    wordStyle,
    voice,
    languageOverride,
    mediaOverlay,
    classNames,
    enableMediaSession,
    voiceControls,
    publicationLanguage,
    sleepOnTrackEnd,
    sleepOnFragmentEnd
  );
  const { generateFromMarkup, detachable, readFromPointer, startInViewport, keepAwake, affordances, standalone: standalonePrefs } = useReadAloudPreferences().preferences;

  const { ReadAloudNavigatorLoad, ReadAloudNavigatorDestroy, isLoaded, isDetachable, getVoices, getSetting, submitPreferences } = useReadAloudNavigator();

  // Standalone has no settings for these: it pauses as the audio player does, and reads what its own verbosity and interruptions set
  const standalone = useContext(ThReadAloudStandaloneContext);
  const standaloneAutoPause = getPlaybackAutoPause({
    autoPlay,
    nextAffordance: affordances.next,
    sleepOnFragmentEnd,
    sleepOnTrackEnd
  });
  // In a reader, a sleep timer end preset replaces the auto pause setting until it has paused there
  const hasSleepTimerEnd = sleepOnFragmentEnd || sleepOnTrackEnd;
  const playerAutoPause = standalone
    ? standaloneAutoPause
    : hasSleepTimerEnd
      ? getPlaybackAutoPause({ autoPlay: true, nextAffordance: affordances.next, sleepOnFragmentEnd, sleepOnTrackEnd })
      : autoPause;
  const standaloneVerbosity = standalonePrefs.verbosity[verbosityKey === "fxl" ? "fxl" : "reflow"];
  // Read at load time, as the other settings
  const standaloneRef = useRef({
    autoPause: standaloneAutoPause,
    verbosity: standaloneVerbosity,
    interruptions: standalonePrefs.interruptions
  });
  useEffect(() => {
    standaloneRef.current = {
      autoPause: standaloneAutoPause,
      verbosity: standaloneVerbosity,
      interruptions: standalonePrefs.interruptions
    };
  }, [standaloneAutoPause, standaloneVerbosity, standalonePrefs.interruptions]);

  const status = useAppSelector(state => state.readAloudPlayer.status);
  const shownChapter = useAppSelector(state => state.publication.progress?.progression?.currentChapter);
  const shownIndex = useAppSelector(state => state.publication.progress?.progression?.currentIndex);
  const shownTocEntryHref = useAppSelector(state => state.publication.toc?.currentEntry?.href);
  const shownAdjacentTimelineItems = useAppSelector(state => state.publication.adjacentTimelineItems);

  useSleepTimerCountdown();

  const { applyTheme } = useHighlightPresets();
  const { applyLayout } = useProsodyPresets();

  // Factories may be recreated on each render, so they are read at load time only
  const configRef = useRef(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // Recolors the highlight when the reading theme changes
  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  // Pausing after each spread becomes pausing after each sentence outside fixed layout
  useEffect(() => {
    if (!standalone) applyLayout();
  }, [standalone, applyLayout]);

  // Also after the auto pause setting is submitted, which a set end preset overrides
  useEffect(() => {
    if (isLoaded) submitPreferences({ autoPause: playerAutoPause });
  }, [isLoaded, playerAutoPause, autoPause, submitPreferences]);

  useEffect(() => {
    if (!navigatorReady || !isActive || !hasMetadata) return;

    const navigator = getNavigator();
    if (!navigator) return;

    // Read at load time only: settings changes are submitted to the loaded navigator
    const { settings } = cache.current;
    const preferences = standalone
      ? {
          ...settings,
          autoPause: standaloneRef.current.autoPause,
          verbosity: standaloneRef.current.verbosity,
          interruptions: standaloneRef.current.interruptions
        }
      : settings;

    // Persisted with the player state, but only valid for the navigator they came from
    dispatch(resetReadAloudPlayer());

    let voices: ReadiumSpeechVoice[] = [];
    let mediaOverlays: MediaOverlays | undefined;

    // The default voice is picked asynchronously by the engine, so it is only known once state changes
    const syncVoiceControls = () => {
      let voiceControls = mediaOverlayControls;
      if (!mediaOverlays || !getSetting("mediaOverlay")) {
        const voiceId = getMainVoiceId(getSetting("voice"), cache.current.publicationLanguage);
        const mainVoice = voices.find((item) => getVoiceId(item) === voiceId);
        if (!mainVoice) return;
        voiceControls = getVoiceControls(mainVoice);
      }
      const current = cache.current.voiceControls;
      if (current.boundary !== voiceControls.boundary || current.speed !== voiceControls.speed || current.pitch !== voiceControls.pitch) {
        dispatch(setReadAloudVoiceControls(voiceControls));
      }
    };

    // The sleep timer's end presets end once the navigator pauses at the next item: before the item changes, or after it while the next resource loads
    let navigatorState: ReadAloudState | null = null;
    let navigation = emptyNavigation;
    let crossed: "timelineItem" | "resource" | null = null;

    const endSleepTimer = () => {
      if (crossed === "resource" && cache.current.sleepTimerOnTrackEnd) dispatch(setReadAloudSleepTimer({ onTrackEnd: false }));
      if (cache.current.sleepTimerOnFragmentEnd) dispatch(setReadAloudSleepTimer({ onFragmentEnd: false }));
      crossed = null;
    };

    const followSleepTimerState = (state: ReadAloudState) => {
      navigatorState = state;
      if (crossed && state === "paused") endSleepTimer();
      if (state === "playing") crossed = null;
    };

    const followSleepTimerItem = (item: TimelineItem | undefined, next: ReadAloudNavigationState) => {
      const href = item ? navigator.publication.timeline.linkFor(item)?.href : undefined;
      if (href && navigatorState !== "playing") {
        if (navigation.adjacentReadingOrderItems.next?.href === href.split("#")[0]) {
          crossed = "resource";
        } else if (navigation.adjacentTimelineItems.next?.href === href) {
          crossed = "timelineItem";
        }
        if (crossed && navigatorState === "paused") endSleepTimer();
      }
      navigation = next;
    };

    const listeners: ReadAloudListeners = {
      stateChanged: (state) => {
        followSleepTimerState(state);
        dispatch(setReadAloudStatus(state));
        // The toolkit only locks navigation in the content, the app's own navigation is locked with this
        dispatch(setReadAloudNavigationLocked(!isDetachable() && (state === "playing" || state === "loading")));
        syncVoiceControls();
      },
      utteranceChanged: (utterance) => {
        const locator = utterance.locators[0];
        if (locator) positionChanged?.(locator);
      },
      timelineItemChanged: (item) => {
        const next = navigationOf(navigator.publication, item);
        followSleepTimerItem(item, next);
        dispatch(setReadAloudNavigation(next));
      },
      waiting: (isWaiting) => dispatch(setReadAloudWaiting(isWaiting)),
      detachedChanged: (detached) => dispatch(setReadAloudDetached(detached)),
      // As in the audio player, AirPlay reports disconnections it never reconnects from
      remotePlaybackStateChanged: (state) => {
        if (isWebKit) return;
        dispatch(setReadAloudRemotePlaybackState(state));
      },
      voicesChanged: () => {
        dispatch(setReadAloudNavigatorVoice(getSetting("voice") ?? null));
        syncVoiceControls();
      },
      error: (error) => console.warn("Read aloud:", error)
    };

    const { publication } = navigator;
    const provider = configRef.current?.provider?.(publication) ?? new PublicationGuidedNavigationProvider(publication, { generateFromMarkup });
    const engineFactory = configRef.current?.engine;
    const { readFromPointerRules, contextualizationOverrides, segmentationOverrides, substitutions } = configRef.current ?? {};

    let cancelled = false;

    // Fixed layout splits sentences into positioned text fragments
    const defaults: IReadAloudDefaults = { ...readAloudDefaults, reconstruct: isFXL, detachable, readFromPointer, startInViewport };

    const load = async () => {
      let engine: ReadiumSpeechPlaybackEngine | undefined;
      try {
        [engine, mediaOverlays] = await Promise.all([
          engineFactory?.(publication),
          // Speech reads without them
          hasMediaOverlays
            ? MediaOverlays.load(publication).catch((error) => {
                console.warn("Read aloud:", error);
                return undefined;
              })
            : undefined
        ]);
      } catch (error) {
        console.warn("Read aloud:", error);
        // Otherwise the player stays active with nothing to play
        if (!cancelled) setActive(false);
        return;
      }
      if (cancelled) {
        await engine?.destroy().catch((error) => console.warn("Read aloud:", error));
        return;
      }

      // The callback only runs once the navigator is created
      let isLoaded = false;
      await ReadAloudNavigatorLoad({
        navigator,
        listeners,
        preferences,
        defaults,
        provider,
        engine,
        mediaOverlays,
        positionsList,
        keepAwake,
        readFromPointerRules,
        contextualizationOverrides,
        segmentationOverrides,
        substitutions
      }, async () => {
        // Same voices as the voice selector, an empty list leaves it unknown
        const { publicationLanguage } = cache.current;
        isLoaded = true;
        voices = await getVoices({ languages: publicationLanguage ? [publicationLanguage] : undefined });
        if (cancelled) return;
        syncVoiceControls();
        dispatch(setReadAloudAnyVoiceHasBoundaries(voices.length > 0 ? voices.some((item) => getVoiceControls(item).boundary) : null));
      });
      if (!isLoaded && !cancelled) setActive(false);
    };

    load();

    return () => {
      cancelled = true;
      ReadAloudNavigatorDestroy();
      dispatch(resetReadAloudPlayer());
    };
  }, [
    navigatorReady,
    standalone,
    isActive,
    hasMetadata,
    setActive,
    getNavigator,
    positionChanged,
    isFXL,
    hasMediaOverlays,
    positionsList,
    generateFromMarkup,
    detachable,
    readFromPointer,
    startInViewport,
    keepAwake,
    cache,
    dispatch,
    ReadAloudNavigatorLoad,
    ReadAloudNavigatorDestroy,
    isDetachable,
    getVoices,
    getSetting
  ]);

  // Idle, read aloud starts from the navigator's position, so the chapter is the one shown
  useEffect(() => {
    if (!isLoaded || !isActive || status !== "idle") return;
    const navigator = getNavigator();
    if (!navigator) return;
    const readingOrder = navigator.publication.readingOrder.items;
    // 1-based, see usePublicationProgress
    const index = shownIndex === undefined ? -1 : shownIndex - 1;
    dispatch(setReadAloudNavigation({
      chapter: shownChapter ?? null,
      tocEntryHref: shownTocEntryHref ?? null,
      adjacentTimelineItems: shownAdjacentTimelineItems,
      adjacentReadingOrderItems: index < 0
        ? { previous: null, next: null }
        : { previous: toReadingOrderRef(readingOrder[index - 1]), next: toReadingOrderRef(readingOrder[index + 1]) }
    }));
  }, [isLoaded, isActive, status, getNavigator, shownChapter, shownIndex, shownTocEntryHref, shownAdjacentTimelineItems, dispatch]);

  // So that the next publication doesn't start reading on its own
  useEffect(() => {
    return () => {
      setActive(false);
    };
  }, [setActive]);
};

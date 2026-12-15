"use client";

import { useState, useRef, useCallback, useMemo, useLayoutEffect } from "react";

import readerStyles from "../assets/styles/thorium-web.reader.app.module.css";

import { StatefulReaderProps } from "../Reader/StatefulReaderWrapper";

import {
  ThLayoutUI,
  ThProgressionFormat,
  ThSpacingSettingsKeys,
  ThSettingsKeys,
  ThDockingKeys,
  ThActionsKeys,
  ThReadAloudActionKeys
} from "@/preferences/models";

import { ThPluginRegistry } from "../Plugins/PluginRegistry";

import { ThPluginProvider } from "../Plugins/PluginProvider";
import { NavigatorProvider } from "@/core/Navigator";

import {
  BasicTextSelection,
  ContextMenuEvent,
  FrameClickEvent,
  SuspiciousActivityEvent,
} from "@readium/navigator-html-injectables";
import { VisualNavigatorViewport, WebPubNavigatorListeners } from "@readium/navigator";
import {
  Locator,
  Publication,
  TimelineItem
} from "@readium/shared";

import { StatefulDockingWrapper } from "../Docking/StatefulDockingWrapper";
import { StatefulReaderHeader } from "../StatefulReaderHeader";
import { StatefulReaderFooter } from "../StatefulReaderFooter";
import { PositionStorage, ReadAloudConfig } from "../Reader/StatefulReaderWrapper";

import { usePreferences } from "@/preferences/hooks/usePreferences";
import { useSettingsComponentStatus } from "@/components/Settings/hooks/useSettingsComponentStatus";
import { useWebPubNavigator } from "@/core/Hooks/WebPub";
import { useReadAloudNavigator } from "@/core/Hooks/ReadAloud";
import { useReadAloudInit, useReadAloudMetadata, useReadAloudState } from "@/components/ReadAloud/Hooks";
import { useWebPubReaderInit } from "./Hooks/useReaderInit";
import { useWebPubStatelessCache } from "./Hooks/useWebPubStatelessCache";
import { useWebPubKeyboardPeripherals } from "./Hooks/useWebPubKeyboardPeripherals";
import { useFullscreen } from "@/core/Hooks/useFullscreen";
import { useI18n } from "@/i18n/useI18n";
import { usePublicationProgress } from "@/core/Hooks/usePublicationProgress";
import { useTimelineAdjacency } from "@/core/Hooks/useTimelineAdjacency";
import { useTocEntryTracking } from "@/components/Actions/Toc/useTocEntryTracking";
import { useTocTreeBuilder } from "@/core/Hooks/useTocTreeBuilder";
import { usePositionStorage } from "@/hooks/usePositionStorage";
import { useSettingsStorage } from "@/hooks/useSettingsStorage";
import { useDocumentTitle } from "@/core/Hooks/useDocumentTitle";
import { resolveDocumentTitle } from "@/helpers/resolveDocumentTitle";
import { useSpacingPresets } from "../Settings/Spacing/hooks/useSpacingPresets";
import { useFonts } from "@/core/Hooks/fonts/useFonts";
import { useZoomCallbacks } from "@/components/Settings/hooks/useZoomCallbacks";
import { useFocusedDockableKey } from "../Docking/hooks/useFocusedDockableKey";

import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { 
  setLoading,
  setHovering, 
  setImmersive,
  toggleImmersive, 
  setFullscreen,
} from "@/lib/readerReducer";
import {
  setProgress,
  setPublicationStart,
  setPublicationEnd
} from "@/lib/publicationReducer";
import { toggleActionOpen, dockAction } from "@/lib/actionsReducer";

import classNames from "classnames";
import { createDefaultPlugin } from "../Plugins/helpers/createDefaultPlugin";
import { getReaderClassNames } from "../Helpers/getReaderClassNames";
import { resolveContentProtectionConfig } from "@/preferences/models/protection";
import { NavPeripheralType, PlaybackPeripheralType, fromActionPeripheralType, fromDockingPeripheralType } from "@/helpers/peripherals";
import { withVisibleElement } from "@/helpers/withVisibleElement";

export const ExperimentalWebPubStatefulReader = ({
  publication,
  localDataKey,
  plugins,
  positionStorage,
  publicationKey,
  settingsStorage,
  readAloud,
  containerRefSetter
}: StatefulReaderProps) => {
  const [pluginsRegistered, setPluginsRegistered] = useState(false);
  const isSettingsHydrated = useSettingsStorage(publicationKey ?? null, "webPub", settingsStorage);

  useLayoutEffect(() => {
    const registeredPlugins = plugins && plugins.length > 0 ? plugins : [createDefaultPlugin()];
    registeredPlugins.forEach(plugin => {
      ThPluginRegistry.register(plugin);
    });
    setPluginsRegistered(true);

    // The registry is shared, the next reader must not inherit this one's components
    return () => {
      registeredPlugins.forEach(plugin => {
        ThPluginRegistry.unregister(plugin.id);
      });
    };
  }, [plugins]);

  if (!pluginsRegistered || !isSettingsHydrated) {
    return null;
  }

  return (
    <>
      <ThPluginProvider>
        <StatefulReaderInner publication={ publication } localDataKey={ localDataKey } positionStorage={ positionStorage } readAloud={ readAloud } containerRefSetter={ containerRefSetter } />
      </ThPluginProvider>
    </>
  );
};

const StatefulReaderInner = ({ publication, localDataKey, positionStorage, readAloud, containerRefSetter }: { publication: Publication; localDataKey: string | null; positionStorage?: PositionStorage; readAloud?: ReadAloudConfig; containerRefSetter?: (el: Element | null) => void }) => {
  const { preferences, getFontMetadata, getFontInjectables } = usePreferences();
  const { t } = useI18n();
  const { getEffectiveSpacingValue } = useSpacingPresets();
  const { injectFontResources, removeFontResources } = useFonts();

  // Check if font family component is being used
  const { isComponentUsed: isFontFamilyUsed } = useSettingsComponentStatus({
    settingsKey: ThSettingsKeys.fontFamily,
    publicationType: "webpub",
  });

  const container = useRef<HTMLDivElement>(null);

  const textAlign = useAppSelector(state => state.webPubSettings.textAlign);
  const fontFamily = useAppSelector(state => state.webPubSettings.fontFamily);
  const fontWeight = useAppSelector(state => state.webPubSettings.fontWeight);
  const hyphens = useAppSelector(state => state.webPubSettings.hyphens);
  const ligatures = useAppSelector(state => state.webPubSettings.ligatures);
  const noRuby = useAppSelector(state => state.webPubSettings.noRuby);
  const letterSpacing = getEffectiveSpacingValue(ThSpacingSettingsKeys.letterSpacing);
  const lineHeight = getEffectiveSpacingValue(ThSpacingSettingsKeys.lineHeight);
  const paragraphIndent = getEffectiveSpacingValue(ThSpacingSettingsKeys.paragraphIndent);
  const paragraphSpacing = getEffectiveSpacingValue(ThSpacingSettingsKeys.paragraphSpacing);
  const publisherStyles = useAppSelector(state => state.webPubSettings.publisherStyles);
  const textNormalization = useAppSelector(state => state.webPubSettings.textNormalization);
  const wordSpacing = getEffectiveSpacingValue(ThSpacingSettingsKeys.wordSpacing);
  const zoom = useAppSelector(state => state.webPubSettings.zoom);
  const fontLanguage = useAppSelector(state => state.publication.fontLanguage);
  const hasDisplayTransformability = useAppSelector(state => state.publication.hasDisplayTransformability);
  const isImmersive = useAppSelector(state => state.reader.isImmersive);
  const isHovering = useAppSelector(state => state.reader.isHovering);
  const isReadAloudActive = useAppSelector(state => state.readAloudPlayer.isActive);
  const isReadAloudPlaying = useAppSelector(state => state.readAloudPlayer.status === "playing");
  const isReadAloudDetached = useAppSelector(state => state.readAloudPlayer.isDetached);
  const hasMediaOverlays = useAppSelector(state => state.publication.hasMediaOverlays);
  const breakpoint = useAppSelector(state => state.theming.breakpoint);
  const containerBreakpoint = useAppSelector(state => state.theming.containerBreakpoint);

  const cache = useWebPubStatelessCache(
    fontFamily,
    fontWeight,
    hyphens,
    letterSpacing,
    ligatures,
    lineHeight,
    noRuby,
    paragraphIndent,
    paragraphSpacing,
    publisherStyles,
    textAlign,
    textNormalization,
    wordSpacing,
    zoom,
    isReadAloudActive,
    isReadAloudPlaying,
    isReadAloudDetached,
    hasMediaOverlays
  );

  const layoutUI = preferences.theming.layout.ui?.webPub || ThLayoutUI.stacked;

  const dispatch = useAppDispatch();
  const getFocusedDockableKey = useFocusedDockableKey();
  const profile = useAppSelector(state => state.reader.profile);
  const keyboardPeripherals = useWebPubKeyboardPeripherals();

  const onFsChange = useCallback((isFullscreen: boolean) => {
    dispatch(setFullscreen(isFullscreen));
  }, [dispatch]);
  
  const { handleFullscreen } = useFullscreen(onFsChange);
  const { toggleActive: toggleReadAloud } = useReadAloudState();

  const webPubNavigator = useWebPubNavigator();
  const readAloudNavigator = useReadAloudNavigator();
  const { readFromPointer, play: playReadAloud, pause: pauseReadAloud, reattach } = readAloudNavigator;

  const toggleReadAloudPlayback = useCallback(() => {
    if (cache.current.isReadAloudPlaying) {
      pauseReadAloud();
    } else {
      playReadAloud();
      dispatch(setImmersive(true));
    }
  }, [cache, playReadAloud, pauseReadAloud, dispatch]);

  const reattachReadAloud = useCallback(() => {
    if (cache.current.isReadAloudDetached) reattach();
  }, [cache, reattach]);

  const {
    currentPositions,
    canGoBackward,
    canGoForward,
    firstVisibleElementLocator,
    timeline: getNavigatorTimeline
  } = webPubNavigator;

  const { setLocalData, getLocalData, localData } = usePositionStorage(localDataKey, positionStorage);

  const tocTree = useAppSelector(state => state.publication.toc?.tree);

  const [currentTimelineItem, setCurrentTimelineItem] = useState<TimelineItem | undefined>(undefined);

  const { updateAdjacentItems, clearAdjacentItems } = useTimelineAdjacency(getNavigatorTimeline);
  const { updateCurrentTocEntry, clearCurrentTocEntry } = useTocEntryTracking(getNavigatorTimeline, tocTree);

  const timeline = usePublicationProgress({
    publication: publication,
    getNavigatorTimeline,
    currentTimelineItem,
    currentLocation: localData,
    currentPositions: currentPositions() || [],
    positionsList: undefined,
    onChange: (progress) => {
      dispatch(setProgress(progress));
    }
  });

  useDocumentTitle(resolveDocumentTitle(preferences.metadata?.documentTitle?.format, timeline, t));

  const toggleIsImmersive = useCallback(() => {
    // If tap/click in iframe, then header/footer no longer hoovering
    dispatch(setHovering(false));
    dispatch(toggleImmersive());
  }, [dispatch]);

  const { zoomIn, zoomOut } = useZoomCallbacks(webPubNavigator);

  // While read aloud is active, a press on content reads from there, other presses are handled as usual.
  const handlePointer = useCallback((event: FrameClickEvent, fallback: (event: FrameClickEvent) => void) => {
    if (!cache.current.isReadAloudActive) return fallback(event);
    readFromPointer(event).then((handled) => {
      if (!handled) return fallback(event);
      dispatch(setImmersive(true));
    });
  }, [cache, readFromPointer, dispatch]);

  const listeners: WebPubNavigatorListeners = useMemo(() => ({
    frameLoaded: async function (_wnd: Window): Promise<void> {},
    timelineItemChanged: function (item: TimelineItem | undefined): void {
      setCurrentTimelineItem(item);

      if (!item) {
        clearAdjacentItems();
        clearCurrentTocEntry();
        return;
      }

      updateAdjacentItems(item);
      updateCurrentTocEntry(item);
    },
    positionChanged: async function (locator: Locator): Promise<void> {
      const visible = cache.current.hasMediaOverlays ? await firstVisibleElementLocator() : undefined;
      setLocalData(withVisibleElement(locator, visible));

      if (canGoBackward()) {
        dispatch(setPublicationStart(false));
      } else {
        dispatch(setPublicationStart(true));
      }

      if (canGoForward()) {
        dispatch(setPublicationEnd(false));
      } else {
        dispatch(setPublicationEnd(true));
      }
    },
    tap: function (_e: FrameClickEvent): boolean {
      handlePointer(_e, toggleIsImmersive);
      return true;
    },
    click: function (_e: FrameClickEvent): boolean {
      handlePointer(_e, () => {});
      return true;
    },
    zoom: function (_scale: number): void { },
    scroll: function (_delta: number): void { },
    customEvent: function (_key: string, _data: unknown): void { },
    handleLocator: function (locator: Locator): boolean {
      const href = locator.href;

      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        if (confirm(`Open "${href}" ?`)) window.open(href, "_blank");
      } else {
        console.warn("Unhandled locator", locator);
      }
      return false;
    },
    viewportChanged: function (_viewport: VisualNavigatorViewport): void {},
    textSelected: function (_selection: BasicTextSelection): void {},
    contentProtection: function (_type: string, _data: SuspiciousActivityEvent): void {},
    contextMenu: function (_data: ContextMenuEvent): void {},
    peripheral: function (data): void {
      switch (data.type) {
        case NavPeripheralType.zoomIn:  zoomIn();  break;
        case NavPeripheralType.zoomOut: zoomOut(); break;
        case PlaybackPeripheralType.playPause: toggleReadAloudPlayback(); break;
        default: {
          const actionKey = fromActionPeripheralType(data.type);

          if (actionKey === ThActionsKeys.fullscreen) {
            handleFullscreen();
            return;
          }

          // Starts or stops read aloud like its trigger, rather than expanding the player
          if (actionKey === ThActionsKeys.readAloud) {
            toggleReadAloud();
            return;
          }

          // Has no container to open, unlike the other read aloud actions
          if (actionKey === ThReadAloudActionKeys.reattach) {
            reattachReadAloud();
            return;
          }

          if (actionKey && profile) {
            dispatch(toggleActionOpen({ key: actionKey, profile }));
            return;
          }

          const dockingKey = fromDockingPeripheralType(data.type);

          if (dockingKey && profile) {
            const focused = getFocusedDockableKey(dockingKey as ThDockingKeys);
            if (focused) {
              dispatch(dockAction({ key: focused.key, dockingKey: dockingKey as ThDockingKeys, profile, reserved: focused.reserved }));
            }
          }
        }
      }
    },
  }), [setLocalData, firstVisibleElementLocator, cache, canGoBackward, canGoForward, dispatch, handlePointer, toggleIsImmersive, zoomIn, zoomOut, profile, handleFullscreen, toggleReadAloud, toggleReadAloudPlayback, reattachReadAloud, getFocusedDockableKey, updateAdjacentItems, clearAdjacentItems, updateCurrentTocEntry, clearCurrentTocEntry]);

  // getLocalData() returns a plain JSON.parse()'d object on cold load (not yet a real
  // Locator instance) — the navigator calls Timeline.locate() on this at startup, which
  // needs real prototype methods (.time(), etc.), so deserialize it here at the point of use.
  const initialPosition = useMemo(() => {
    const stored = getLocalData();
    return stored ? (Locator.deserialize(stored) ?? null) : null;
  }, [getLocalData]);

  // Initialize reader using the new composite hook
  const { navigatorReady } = useWebPubReaderInit({
    container,
    publication,
    initialPosition,
    listeners,
    preferences,
    cache,
    isFontFamilyUsed,
    fontLanguage,
    hasDisplayTransformability,
    getFontMetadata,
    injectFontResources,
    removeFontResources,
    getFontInjectables,
    contentProtectionConfig: resolveContentProtectionConfig(preferences.contentProtection, t),
    keyboardPeripherals,
    onNavigatorReady: () => {
      dispatch(setLoading(false));
    },
  });

  useTocTreeBuilder(publication, navigatorReady, getNavigatorTimeline);
  useReadAloudInit({ navigatorReady, config: readAloud, getVisualNavigator: webPubNavigator.getInstance });
  useReadAloudMetadata(publication);

  return (
    <>
    <NavigatorProvider
      visualNavigator={ webPubNavigator }
      readAloudNavigator={ navigatorReady ? readAloudNavigator : undefined }
    >
      <main className={ readerStyles.main }>
        <StatefulDockingWrapper>
          <div
            ref={ containerRefSetter }
            className={
              classNames(
                getReaderClassNames({
                  isScroll: true,
                  isImmersive,
                  isHovering,
                  layoutUI,
                  breakpoint,
                  containerBreakpoint
                })
              )
            }
          >
            <StatefulReaderHeader 
              actionKeys={ preferences.actions.webPubOrder }
              actionsOrder={ preferences.actions.webPubOrder }
              layout={ layoutUI } 
              runningHeadFormatPref={ preferences.theming.header?.runningHead?.format?.webPub }
            />

            <article className={ readerStyles.wrapper } aria-label={ t("reader.app.publicationWrapper") }>
              <div id="thorium-web-container" className={ readerStyles.iframeContainer } ref={ container }></div>
            </article>

          <StatefulReaderFooter
            layout={ layoutUI }
            publication={ publication }
            progressionFormatPref={ preferences.theming.progression?.format?.webPub }
            progressionFormatFallback={ ThProgressionFormat.readingOrderIndex }
          />
        </div>
      </StatefulDockingWrapper>
    </main>
  </NavigatorProvider>
  </>
)};
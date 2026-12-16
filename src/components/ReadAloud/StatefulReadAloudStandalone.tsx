"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import readAloudAppStyles from "./assets/styles/thorium-web.readAloud.app.module.css";
import readAloudStandaloneStyles from "./assets/styles/thorium-web.readAloudStandalone.module.css";
import readerHeaderStyles from "../assets/styles/thorium-web.reader.header.module.css";
import overflowMenuStyles from "../Actions/assets/styles/thorium-web.overflow.module.css";

import { Locator, Publication, TimelineItem } from "@readium/shared";
import { HeadlessNavigator } from "@readium/navigator";
import { PositionStorage, ReadAloudConfig, SettingsStorage } from "../Reader/StatefulReaderWrapper";
import { ThProgressionFormat, ThReadAloudStandaloneComponent } from "@/preferences/models";

import { ThPlugin, ThPluginRegistry } from "../Plugins/PluginRegistry";
import { ThPluginProvider } from "../Plugins/PluginProvider";
import { NavigatorProvider } from "@/core/Navigator";
import { StatefulDockingWrapper } from "../Docking/StatefulDockingWrapper";
import { StatefulPlayerHeader } from "../Playback/StatefulPlayerHeader";
import { StatefulPlayerLayout } from "../Playback/StatefulPlayerLayout";
import { StatefulReadAloudCover } from "./StatefulReadAloudCover";
import { StatefulReadAloudMetadata } from "./StatefulReadAloudMetadata";
import { StatefulReadAloudPlaybackControls } from "./StatefulReadAloudPlaybackControls";
import { StatefulReadAloudMediaActions } from "./StatefulReadAloudMediaActions";
import { StatefulReaderProgression } from "../StatefulReaderProgression";

import { useReadAloudNavigator } from "@/core/Hooks/ReadAloud";
import { useReadAloudInit, useReadAloudMetadata, useReadAloudState } from "./Hooks";
import { usePositionStorage } from "@/hooks/usePositionStorage";
import { useSettingsStorage } from "@/hooks/useSettingsStorage";
import { useDocumentTitle } from "@/core/Hooks/useDocumentTitle";
import { usePublicationProgress } from "@/core/Hooks/usePublicationProgress";
import { useTocTreeBuilder } from "@/core/Hooks/useTocTreeBuilder";
import { useTocEntryTracking } from "../Actions/Toc/useTocEntryTracking";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { usePreferences } from "@/preferences/hooks/usePreferences";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setLoading } from "@/lib/readerReducer";
import { setProgress } from "@/lib/publicationReducer";

import { resolveDocumentTitle } from "@/helpers/resolveDocumentTitle";

import { createDefaultPlugin } from "../Plugins/helpers/createDefaultPlugin";
import classNames from "classnames";

const coverMetadataGroup: [ThReadAloudStandaloneComponent, ThReadAloudStandaloneComponent] = [
  ThReadAloudStandaloneComponent.cover,
  ThReadAloudStandaloneComponent.metadata
];

export interface StatefulReadAloudStandaloneProps {
  profile: "epub" | "webPub";
  publication: Publication;
  localDataKey: string | null;
  plugins?: ThPlugin[];
  positionStorage?: PositionStorage;
  publicationKey?: string | null;
  settingsStorage?: SettingsStorage;
  readAloud?: ReadAloudConfig;
  containerRefSetter?: (el: Element | null) => void;
}

export const StatefulReadAloudStandalone = ({
  profile,
  publication,
  localDataKey,
  plugins,
  positionStorage,
  publicationKey,
  settingsStorage,
  readAloud,
  containerRefSetter
}: StatefulReadAloudStandaloneProps) => {
  const [pluginsRegistered, setPluginsRegistered] = useState(false);
  const isSettingsHydrated = useSettingsStorage(publicationKey ?? null, profile, settingsStorage);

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
    <ThPluginProvider>
      <StatefulReadAloudStandaloneInner
        profile={ profile }
        publication={ publication }
        localDataKey={ localDataKey }
        positionStorage={ positionStorage }
        readAloud={ readAloud }
        containerRefSetter={ containerRefSetter }
      />
    </ThPluginProvider>
  );
};

const StatefulReadAloudStandaloneInner = ({
  profile,
  publication,
  localDataKey,
  positionStorage,
  readAloud,
  containerRefSetter
}: {
  profile: "epub" | "webPub";
  publication: Publication;
  localDataKey: string | null;
  positionStorage?: PositionStorage;
  readAloud?: ReadAloudConfig;
  containerRefSetter?: (el: Element | null) => void;
}) => {
  const dispatch = useAppDispatch();
  const { t } = useI18n();
  const { preferences } = useReadAloudPreferences();
  const { preferences: readerPreferences } = usePreferences();
  const { setActive } = useReadAloudState();
  const readAloudNavigator = useReadAloudNavigator();

  const { setLocalData, getLocalData, localData } = usePositionStorage(localDataKey, positionStorage);
  const positionsList = useAppSelector(state => state.publication.positionsList);
  const isFXL = useAppSelector(state => state.publication.isFXL);

  // Created once, so that storing positions doesn't restart it
  const [navigator] = useState(() => {
    const stored = getLocalData();
    return new HeadlessNavigator(publication, (stored && Locator.deserialize(stored)) ?? undefined);
  });
  const getNavigator = useCallback(() => navigator, [navigator]);
  const getNavigatorTimeline = useCallback(() => navigator.timeline, [navigator]);

  const coverRef = useRef<HTMLElement>(null);

  const tocTree = useAppSelector(state => state.publication.toc?.tree);
  const [currentTimelineItem, setCurrentTimelineItem] = useState<TimelineItem | undefined>(undefined);

  const { updateCurrentTocEntry, clearCurrentTocEntry } = useTocEntryTracking(getNavigatorTimeline, tocTree);

  const positionChanged = useCallback((locator: Locator) => {
    setLocalData(locator);
    const item = navigator.timeline.locate(locator);
    setCurrentTimelineItem(item);
    if (item) {
      updateCurrentTocEntry(item);
    } else {
      clearCurrentTocEntry();
    }
  }, [setLocalData, updateCurrentTocEntry, clearCurrentTocEntry, navigator]);

  const position = localData?.locations?.position;

  const timeline = usePublicationProgress({
    publication,
    getNavigatorTimeline,
    currentTimelineItem,
    currentLocation: localData,
    currentPositions: position !== undefined ? [position] : [],
    positionsList,
    onChange: (progress) => {
      dispatch(setProgress(progress));
    }
  });

  useDocumentTitle(resolveDocumentTitle(readerPreferences.metadata?.documentTitle?.format, timeline, t));

  useEffect(() => {
    setActive(true);
    dispatch(setLoading(false));
  }, [setActive, dispatch]);

  useReadAloudInit({ navigatorReady: true, config: readAloud, getNavigator, positionChanged });
  useReadAloudMetadata(publication);
  useTocTreeBuilder(publication, true, getNavigatorTimeline);

  const { secondary } = preferences.standalone.actions;
  const { layout } = preferences.standalone.theming;

  // The reader's progression format, as in its footer
  const progressionFormatPref = profile === "webPub"
    ? readerPreferences.theming.progression?.format?.webPub
    : isFXL
      ? readerPreferences.theming.progression?.format?.fxl
      : readerPreferences.theming.progression?.format?.reflow;
  const progressionFormatFallback = profile === "webPub" || isFXL
    ? ThProgressionFormat.readingOrderIndex
    : ThProgressionFormat.resourceProgression;

  const renderComponent = useCallback((component: ThReadAloudStandaloneComponent) => {
    switch (component) {
      case ThReadAloudStandaloneComponent.cover:
        return <StatefulReadAloudCover key={ component } ref={ coverRef } />;
      case ThReadAloudStandaloneComponent.metadata:
        return <StatefulReadAloudMetadata key={ component } />;
      case ThReadAloudStandaloneComponent.playbackControls:
        return <StatefulReadAloudPlaybackControls key={ component } />;
      case ThReadAloudStandaloneComponent.progression:
        return (
          <StatefulReaderProgression
            key={ component }
            formatPref={ progressionFormatPref }
            fallbackVariant={ progressionFormatFallback }
          />
        );
      case ThReadAloudStandaloneComponent.mediaActions:
        return <StatefulReadAloudMediaActions key={ component } displayOrder={ preferences.standalone.actions.primary.displayOrder } />;
    }
  }, [preferences.standalone.actions.primary.displayOrder, progressionFormatPref, progressionFormatFallback]);

  return (
    <NavigatorProvider readAloudNavigator={ readAloudNavigator }>
      <main className={ readAloudAppStyles.main }>
        <StatefulDockingWrapper>
          <div ref={ containerRefSetter } className={ readAloudAppStyles.shell }>
            <StatefulPlayerHeader
              actionKeys={ secondary.displayOrder as string[] }
              prefs={{ ...secondary, displayOrder: secondary.displayOrder as string[] }}
              className={ classNames(readAloudAppStyles.topBar, readerHeaderStyles.header) }
              compounds={{
                backLink: { className: readerHeaderStyles.backlinkWrapper },
                actions: { className: readerHeaderStyles.actionsWrapper },
                overflowMenu: { className: overflowMenuStyles.hint }
              }}
            />

            <StatefulPlayerLayout
              compact={ layout.compact.order }
              expanded={ layout.expanded }
              group={ coverMetadataGroup }
              coverRef={ coverRef }
              renderComponent={ renderComponent }
              className={ readAloudStandaloneStyles.wrapper }
              compounds={{
                expanded: { className: readAloudStandaloneStyles.wrapperExpanded },
                expandedStart: { className: readAloudStandaloneStyles.expandedStart },
                expandedEnd: { className: readAloudStandaloneStyles.expandedEnd },
                group: { className: readAloudStandaloneStyles.coverMetadataGroup }
              }}
            />
          </div>
        </StatefulDockingWrapper>
      </main>
    </NavigatorProvider>
  );
};

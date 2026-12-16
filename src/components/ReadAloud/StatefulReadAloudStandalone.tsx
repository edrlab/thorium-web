"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";

import readAloudAppStyles from "./assets/styles/thorium-web.readAloud.app.module.css";

import { Locator, Publication } from "@readium/shared";
import { HeadlessNavigator } from "@readium/navigator";
import { PositionStorage, ReadAloudConfig, SettingsStorage } from "../Reader/StatefulReaderWrapper";

import { ThPlugin, ThPluginRegistry } from "../Plugins/PluginRegistry";
import { ThPluginProvider } from "../Plugins/PluginProvider";
import { NavigatorProvider } from "@/core/Navigator";
import { StatefulReadAloudPlayer } from "./StatefulReadAloudPlayer";

import { useReadAloudNavigator } from "@/core/Hooks/ReadAloud";
import { useReadAloudInit, useReadAloudMetadata, useReadAloudState } from "./Hooks";
import { usePositionStorage } from "@/hooks/usePositionStorage";
import { useSettingsStorage } from "@/hooks/useSettingsStorage";
import { useDocumentTitle } from "@/core/Hooks/useDocumentTitle";

import { useAppDispatch } from "@/lib/hooks";
import { setLoading } from "@/lib/readerReducer";

import { createDefaultPlugin } from "../Plugins/helpers/createDefaultPlugin";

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
      <StatefulReadAloudStandaloneInner publication={ publication } localDataKey={ localDataKey } positionStorage={ positionStorage } readAloud={ readAloud } containerRefSetter={ containerRefSetter } />
    </ThPluginProvider>
  );
};

const StatefulReadAloudStandaloneInner = ({ publication, localDataKey, positionStorage, readAloud, containerRefSetter }: { publication: Publication; localDataKey: string | null; positionStorage?: PositionStorage; readAloud?: ReadAloudConfig; containerRefSetter?: (el: Element | null) => void }) => {
  const dispatch = useAppDispatch();
  const { setActive } = useReadAloudState();
  const readAloudNavigator = useReadAloudNavigator();

  const { setLocalData, getLocalData } = usePositionStorage(localDataKey, positionStorage);

  // Created once, so that storing positions doesn't restart it
  const [navigator] = useState(() => {
    const stored = getLocalData();
    return new HeadlessNavigator(publication, (stored && Locator.deserialize(stored)) ?? undefined);
  });
  const getNavigator = useCallback(() => navigator, [navigator]);

  useDocumentTitle(publication.metadata.title.getTranslation("en"));

  useEffect(() => {
    setActive(true);
    dispatch(setLoading(false));
  }, [setActive, dispatch]);

  useReadAloudInit({ navigatorReady: true, config: readAloud, getNavigator, positionChanged: setLocalData });
  useReadAloudMetadata(publication);

  return (
    <NavigatorProvider readAloudNavigator={ readAloudNavigator }>
      <main className={ readAloudAppStyles.main }>
        <div ref={ containerRefSetter } className={ readAloudAppStyles.shell }>
          <StatefulReadAloudPlayer />
        </div>
      </main>
    </NavigatorProvider>
  );
};

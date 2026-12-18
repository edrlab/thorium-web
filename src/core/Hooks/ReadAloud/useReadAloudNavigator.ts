"use client";

import { useCallback, useSyncExternalStore } from "react";

import { Locator } from "@readium/shared";
import { FrameClickEvent } from "@readium/navigator-html-injectables";
import {
  ContextualizationOverrides,
  GuidedNavigationProvider,
  IReadAloudDefaults,
  IReadAloudPreferences,
  MediaOverlays,
  ReadAloudListeners,
  ReadAloudNavigator,
  ReadAloudPreferences,
  ReadAloudSettings,
  ReadAloudState,
  ReadAloudVoicesOptions,
  ReadFromPointerRule,
  ReadiumSpeechPlaybackEngine,
  ReadiumSpeechVoice,
  SegmentationOverrides,
  SubstitutionTable
} from "@readium/navigator";

import { SerializedLocator } from "@/helpers/serializePositions";

// Module scoped, singleton instance of navigator
let navigatorInstance: ReadAloudNavigator | null = null;
let loadToken = 0;

const subscribers = new Set<() => void>();

const notify = () => subscribers.forEach((callback) => callback());

const subscribe = (callback: () => void) => {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
};

const getIsLoaded = () => navigatorInstance !== null;

const warn = (error: unknown) => console.warn("ReadAloudNavigator:", error);

const destroyInstance = async () => {
  const instance = navigatorInstance;
  if (!instance) return;
  navigatorInstance = null;
  notify();
  await instance.destroy().catch(warn);
};

export interface ReadAloudNavigatorLoadProps {
  navigator: ConstructorParameters<typeof ReadAloudNavigator>[0];
  listeners: ReadAloudListeners;
  preferences?: IReadAloudPreferences;
  defaults?: IReadAloudDefaults;
  engine?: ReadiumSpeechPlaybackEngine;
  provider?: GuidedNavigationProvider;
  mediaOverlays?: MediaOverlays;
  positionsList?: SerializedLocator[];
  keepAwake?: boolean;
  readFromPointerRules?: ReadFromPointerRule[];
  contextualizationOverrides?: ContextualizationOverrides;
  segmentationOverrides?: SegmentationOverrides;
  substitutions?: SubstitutionTable;
}

export const useReadAloudNavigator = () => {
  const isLoaded = useSyncExternalStore(subscribe, getIsLoaded, () => false);

  const submitPreferences = useCallback(async (preferences: IReadAloudPreferences) => {
    await navigatorInstance?.submitPreferences(new ReadAloudPreferences(preferences)).catch(warn);
  }, []);

  const getSetting = useCallback(<K extends keyof ReadAloudSettings>(settingKey: K): ReadAloudSettings[K] | undefined => {
    return navigatorInstance?.settings[settingKey];
  }, []);

  const settings = useCallback((): Readonly<ReadAloudSettings> | undefined => {
    return navigatorInstance?.settings;
  }, []);

  const ReadAloudNavigatorLoad = useCallback(async (config: ReadAloudNavigatorLoadProps, cb?: Function) => {
    const token = ++loadToken;

    await destroyInstance();
    if (token !== loadToken) {
      await config.engine?.destroy().catch(warn);
      return;
    }

    try {
      navigatorInstance = new ReadAloudNavigator(
        config.navigator,
        config.listeners,
        {
          engine: config.engine,
          provider: config.provider,
          mediaOverlays: config.mediaOverlays,
          positions: config.positionsList?.map((p) => Locator.deserialize(p)).filter((l): l is Locator => !!l),
          preferences: config.preferences || {},
          defaults: config.defaults || {},
          keepAwake: config.keepAwake,
          readFromPointerRules: config.readFromPointerRules,
          contextualizationOverrides: config.contextualizationOverrides,
          segmentationOverrides: config.segmentationOverrides,
          substitutions: config.substitutions
        }
      );
    } catch (error) {
      warn(error);
      await config.engine?.destroy().catch(warn);
      return;
    }

    notify();
    cb?.();
  }, []);

  const ReadAloudNavigatorDestroy = useCallback(async (cb?: Function) => {
    loadToken++;
    cb?.();
    await destroyInstance();
  }, []);

  const play = useCallback(async (from?: Locator) => {
    await navigatorInstance?.play(from).catch(warn);
  }, []);

  const go = useCallback(async (to: Locator): Promise<boolean> => {
    return await navigatorInstance?.go(to).catch((error) => {
      warn(error);
      return false;
    }) ?? false;
  }, []);

  const readFromPointer = useCallback(async (event: FrameClickEvent): Promise<boolean> => {
    return await navigatorInstance?.readFromPointer(event).catch((error) => {
      warn(error);
      return false;
    }) ?? false;
  }, []);

  const pause = useCallback(() => {
    navigatorInstance?.pause();
  }, []);

  const stop = useCallback(() => {
    navigatorInstance?.stop();
  }, []);

  const next = useCallback(async (): Promise<boolean> => {
    return await navigatorInstance?.next().catch((error) => {
      warn(error);
      return false;
    }) ?? false;
  }, []);

  const previous = useCallback(async (): Promise<boolean> => {
    return await navigatorInstance?.previous().catch((error) => {
      warn(error);
      return false;
    }) ?? false;
  }, []);

  const state = useCallback((): ReadAloudState => {
    return navigatorInstance?.state ?? "idle";
  }, []);

  const isDetachable = useCallback((): boolean => {
    return navigatorInstance?.detachable ?? true;
  }, []);

  const isDetached = useCallback((): boolean => {
    return navigatorInstance?.detached ?? false;
  }, []);

  const reattach = useCallback((): boolean => {
    return navigatorInstance?.reattach() ?? false;
  }, []);

  const getVoices = useCallback(async (options?: ReadAloudVoicesOptions): Promise<ReadiumSpeechVoice[]> => {
    return await navigatorInstance?.getVoices(options).catch((error) => {
      warn(error);
      return [];
    }) ?? [];
  }, []);

  const getLanguages = useCallback(async (): Promise<string[]> => {
    return await navigatorInstance?.getLanguages().catch((error) => {
      warn(error);
      return [];
    }) ?? [];
  }, []);

  const getPublicationLanguages = useCallback((): string[] => {
    return navigatorInstance?.getPublicationLanguages() ?? [];
  }, []);

  return {
    ReadAloudNavigatorLoad,
    ReadAloudNavigatorDestroy,
    isLoaded,
    play,
    go,
    readFromPointer,
    pause,
    stop,
    next,
    previous,
    state,
    isDetachable,
    isDetached,
    reattach,
    getVoices,
    getLanguages,
    getPublicationLanguages,
    preferencesEditor: navigatorInstance?.preferencesEditor,
    remotePlayback: navigatorInstance?.remotePlayback,
    getSetting,
    settings,
    submitPreferences
  }
}

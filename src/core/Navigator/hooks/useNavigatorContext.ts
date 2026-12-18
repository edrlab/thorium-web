import { useContext, useMemo } from "react";
import { NavigatorContext } from "../NavigatorProvider";
import { DivinaSettings, EpubSettings, WebPubSettings, FXLFrameManager, FrameManager, WebPubFrameManager, ScriptMode } from "@readium/navigator";
import { Link, Locator } from "@readium/shared";

// Import the navigator hook types
import type { useEpubNavigator } from "../../Hooks/Epub/useEpubNavigator";
import type { useWebPubNavigator } from "../../Hooks/WebPub/useWebPubNavigator";
import type { useDivinaNavigator } from "../../Hooks/Divina/useDivinaNavigator";
import type { useAudioNavigator } from "../../Hooks/Audio/useAudioNavigator";

// Define proper types for navigator interfaces
type VisualNavigator = ReturnType<typeof useEpubNavigator> | ReturnType<typeof useWebPubNavigator> | ReturnType<typeof useDivinaNavigator>;
type MediaNavigator = ReturnType<typeof useAudioNavigator>;

// Union of all settings keys across all navigator types
type AllVisualSettings = EpubSettings & WebPubSettings & DivinaSettings;

// Define the callback type used across navigators
type NavigationCallback = (ok: boolean) => void;

// Playback controls of the media navigator, or of the read-aloud navigator once loaded
interface PlaybackNavigator {
  play(): void;
  pause(): void;
  skipBackward(): void;
  skipForward(): void;
}

const noop = () => {};

// Define the unified navigator interface
interface UnifiedNavigator {
  // Navigation methods available in both
  go(locator: Locator, animated: boolean, callback: NavigationCallback): void;
  goLink(link: Link, animated: boolean, callback: NavigationCallback): void;
  currentLocator(): Locator | undefined;

  // Unified forward/backward navigation
  goForward(animated: boolean, callback: NavigationCallback): void;
  goBackward(animated: boolean, callback: NavigationCallback): void;

  // Check if navigator is visual
  isVisual(): boolean;

  // Script mode of the current publication (undefined for media navigators)
  getScriptMode(): ScriptMode | undefined;

  // Visual-specific methods (only available when isVisual() is true)
  getCframes?(): (FXLFrameManager | FrameManager | WebPubFrameManager | undefined)[] | undefined;

  // Access to underlying navigator for advanced use cases
  underlying: VisualNavigator | MediaNavigator;
}

// getSetting wrapper covering all settings from both navigator types
const createUnifiedGetSetting = (navigator: VisualNavigator) => {
  return <K extends keyof AllVisualSettings>(settingKey: K): AllVisualSettings[K] => {
    return (navigator.getSetting as (key: K) => AllVisualSettings[K])(settingKey);
  };
};

// Type guards to check navigator type - using context reference instead of fragile method detection
const isVisualNavigator = (
  navigator: VisualNavigator | MediaNavigator, 
  contextVisual: VisualNavigator | undefined
): navigator is VisualNavigator => {
  return navigator === contextVisual;
};

export const useNavigator = () => {
  const context = useContext(NavigatorContext);
  if (!context) {
    throw new Error("useNavigator must be used within NavigatorProvider");
  }

  // Build unified navigator, recreating only when the underlying navigators change
  const unified = useMemo<UnifiedNavigator | null>(() => {
    // Prefer visual navigator when available, fallback to media
    const navigator = context.visual || context.media;
    if (!navigator) return null;

    const isVisual = isVisualNavigator(navigator, context.visual);

    return {
      go: (locator: Locator, animated: boolean, callback: NavigationCallback) => {
        return navigator.go(locator, animated, callback);
      },
      goLink: (link: Link, animated: boolean, callback: NavigationCallback) => {
        return navigator.goLink(link, animated, callback);
      },
      currentLocator: (): Locator | undefined => navigator.currentLocator(),

      goForward: (animated: boolean, callback: NavigationCallback) => {
        if (navigator.goForward) {
          return navigator.goForward(animated, callback);
        }
        return callback?.(false);
      },

      goBackward: (animated: boolean, callback: NavigationCallback) => {
        if (navigator.goBackward) {
          return navigator.goBackward(animated, callback);
        }
        return callback?.(false);
      },

      isVisual: () => isVisual,

      getScriptMode: (): ScriptMode | undefined => {
        if (isVisual && (navigator as VisualNavigator).getScriptMode) {
          return (navigator as VisualNavigator).getScriptMode?.();
        }
        return undefined;
      },

      getCframes: isVisual ? navigator.getCframes?.bind(navigator) : undefined,

      underlying: navigator
    };
  }, [context.visual, context.media]);

  // Memoize visual navigator wrapper to prevent recreation
  const visualMemo = useMemo(() => {
    if (!context.visual) return null;
    
    const visualNavigator = context.visual;
    return {
      ...visualNavigator,
      getSetting: createUnifiedGetSetting(visualNavigator)
    };
  }, [context.visual]);

  // Memoize media navigator to prevent recreation
  const mediaMemo = useMemo(() => {
    return context.media;
  }, [context.media]);

  // Loads asynchronously after the reader, so consumers must handle null instead of throwing
  const readAloudMemo = useMemo(() => {
    return context.readAloud?.isLoaded ? context.readAloud : null;
  }, [context.readAloud]);

  const playback = useMemo<PlaybackNavigator>(() => {
    if (readAloudMemo) {
      return {
        play: () => { readAloudMemo.play() },
        pause: readAloudMemo.pause,
        skipBackward: () => { readAloudMemo.previous() },
        skipForward: () => { readAloudMemo.next() }
      };
    }
    if (mediaMemo) {
      return {
        play: mediaMemo.play,
        pause: mediaMemo.pause,
        skipBackward: mediaMemo.skipBackward,
        skipForward: mediaMemo.skipForward
      };
    }
    return { play: noop, pause: noop, skipBackward: noop, skipForward: noop };
  }, [readAloudMemo, mediaMemo]);

  return useMemo(() => ({
    hasVisual: !!visualMemo,
    hasMedia: !!mediaMemo,
    get visual() {
      if (!visualMemo) throw new Error("Visual navigator not available");
      return visualMemo;
    },
    get media() {
      if (!mediaMemo) throw new Error("Media navigator not available");
      return mediaMemo;
    },
    get readAloud() {
      return readAloudMemo;
    },
    get playback(): PlaybackNavigator {
      return playback;
    },
    get unified(): UnifiedNavigator {
      if (!unified) throw new Error("No navigator available");
      return unified;
    }
  }), [visualMemo, mediaMemo, readAloudMemo, playback, unified]);
};
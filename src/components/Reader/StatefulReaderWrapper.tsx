import { lazy, Suspense, useState, useEffect } from "react";

import { Publication, Locator } from "@readium/shared";
import { AudioMediaElementSetup, AudioMseLoaderFactory, ContextualizationOverrides, getScriptMode, GuidedNavigationProvider, ReadFromPointerRule, ReadiumSpeechPlaybackEngine, SegmentationOverrides, SubstitutionTable } from "@readium/navigator";
import { ThThemeKeys, ThemeKeyType, useTheming } from "@/preferences";

import { usePreferences } from "@/preferences/hooks/usePreferences";
import { useAudioPreferences } from "@/preferences/hooks/useAudioPreferences";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { ThAudioPreferencesProvider } from "@/preferences/ThAudioPreferencesProvider";
import { ThPreferencesProvider } from "@/preferences/ThPreferencesProvider";
import { ThReadAloudPreferencesProvider } from "@/preferences/ThReadAloudPreferencesProvider";
import { ThI18nProvider } from "@/i18n/ThI18nProvider";

import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import {
  setBreakpoint,
  setContainerBreakpoint,
  setColorScheme,
  setContrast,
  setForcedColors,
  setMonochrome,
  setReducedMotion,
  setReducedTransparency,
} from "@/lib/themeReducer";
import { setFontLanguage, setCoverTheme } from "@/lib/publicationReducer";
import { SettingsReducerState } from "@/lib/settingsReducer";
import { WebPubSettingsReducerState } from "@/lib/webPubSettingsReducer";
import { DivinaSettingsReducerState } from "@/lib/divinaSettingsReducer";
import { AudioSettingsState } from "@/lib/audioSettingsReducer";
import { ReadAloudSettingsReducerState } from "@/lib/readAloudSettingsReducer";
import { ReadAloudPlayerReducerState } from "@/lib/readAloudPlayerReducer";
import { ThemeStateObject } from "@/lib/themeReducer";
import { propsToCSSVars } from "@/core/Helpers/propsToCSSVars";
import { prefixString } from "@/core/Helpers/prefixString";
import { useCoverBlobUrl } from "@/hooks/useCoverBlobUrl";
import { ThCoverUrlResolver, ThCoverUrlResolverContext } from "@/core/Hooks/useCoverUrlResolver";
import { ThPlugin } from "../Plugins";
import { StatefulLoader } from "@/components/Misc";
import { ThPreferences, CustomizableKeys } from "@/preferences/preferences";
import { ThAudioPreferences } from "@/preferences/audioPreferences";
import { ThPreferencesAdapter } from "@/preferences/adapters/ThPreferencesAdapter";
import { ThReadAloudPreferencesAdapter } from "@/preferences/adapters/ThReadAloudPreferencesAdapter";
import { ThReadAloudPref } from "@/preferences/readAloudPreferences";
import { ThAudioPreferencesAdapter } from "@/preferences/adapters/ThAudioPreferencesAdapter";
import { InitOptions } from "i18next";

const StatefulEpubReader = lazy(() => import("@/components/Epub").then(mod => ({ default: mod.StatefulReader })));
const StatefulWebPubReader = lazy(() => import("@/components/WebPub").then(mod => ({ default: mod.ExperimentalWebPubStatefulReader })));
const StatefulDivinaReader = lazy(() => import("@/components/Divina").then(mod => ({ default: mod.StatefulDivinaReader })));
const StatefulPlayer = lazy(() => import("@/components/Audio").then(mod => ({ default: mod.StatefulPlayer })));
const StatefulReadAloudStandalone = lazy(() => import("@/components/ReadAloud").then(mod => ({ default: mod.StatefulReadAloudStandalone })));

export interface PositionStorage {
  get: () => Locator | undefined;
  set: (locator: Locator) => void | Promise<void>;
}

// Only the reader's profile settings that aren't global, see ThSettingsStorageStrategies
export interface StoredSettings {
  settings?: Partial<SettingsReducerState>;
  webPubSettings?: Partial<WebPubSettingsReducerState>;
  divinaSettings?: Partial<DivinaSettingsReducerState>;
  audioSettings?: Partial<AudioSettingsState>;
  readAloudSettings?: Partial<ReadAloudSettingsReducerState>;
  readAloudPlayer?: Pick<ReadAloudPlayerReducerState, "isActive" | "layout">;
  theme?: ThemeStateObject;
}

export interface SettingsStorage {
  get: () => StoredSettings | undefined | Promise<StoredSettings | undefined>;
  set: (settings: StoredSettings) => void | Promise<void>;
}

export interface ReadAloudConfig {
  provider?: (publication: Publication) => GuidedNavigationProvider;
  // Called on each start, as the read-aloud navigator destroys its engine when it stops
  engine?: (publication: Publication) => ReadiumSpeechPlaybackEngine | Promise<ReadiumSpeechPlaybackEngine>;
  readFromPointerRules?: ReadFromPointerRule[];
  contextualizationOverrides?: ContextualizationOverrides;
  segmentationOverrides?: SegmentationOverrides;
  substitutions?: SubstitutionTable;
}

export interface StatefulReaderProps {
  publication: Publication;
  localDataKey: string | null;
  plugins?: ThPlugin[];
  positionStorage?: PositionStorage;
  publicationKey?: string | null;
  settingsStorage?: SettingsStorage;
  readAloud?: ReadAloudConfig;
  containerRefSetter?: (el: Element | null) => void;
}

export type ThPluginFactory = () => ThPlugin[] | Promise<ThPlugin[]>;

export interface ReaderPlugins {
  epub?: ThPluginFactory;
  webPub?: ThPluginFactory;
  audio?: ThPluginFactory;
  divina?: ThPluginFactory;
  /** Read aloud standalone, for EPUB and WebPub publications opened with `listen`. */
  listen?: ThPluginFactory;
}

export interface ReaderComponentProps<
  P extends "epub" | "webPub" | "audio" | "divina" | undefined | null = undefined,
  K extends CustomizableKeys = {}
> {
  profile: P;
  publication: Publication;
  localDataKey: string | null;
  isLoading?: boolean;
  positionStorage?: PositionStorage;
  publicationKey?: string | null;
  settingsStorage?: SettingsStorage;
  readAloud?: ReadAloudConfig;
  /**
   * EPUB and WebPub only: opens read aloud standalone, which reads the
   * publication aloud without displaying it, from the stored position.
   */
  listen?: boolean;
  plugins?: ReaderPlugins;
  i18n?: Partial<InitOptions>;
  /**
   * Audio profile only: called with the persistent playback element before
   * the first src is assigned, so the host can prepare it. Use for MSE/EME
   * setups. Loading is deferred until a returned promise settles.
   */
  mediaElementSetup?: AudioMediaElementSetup;
  /**
   * Audio profile only: when provided, media bytes reach the playback element
   * through Media Source Extensions — the navigator creates one loader per
   * track via this factory and the loader owns all fetching. Supply one for
   * e.g. EME encrypted audio, since browsers have poor support for encrypted
   * audio directly through `src`.
   */
  audioMseLoaderFactory?: AudioMseLoaderFactory;
  /**
   * Rewrites absolute http(s) cover URLs before they are fetched, e.g. to
   * route them through a CORS proxy. Covers are fetched to display them in
   * the audio player and to generate themes from them. Relative and blob:
   * URLs are left as-is. Without it, cover URLs are used unchanged.
   */
  resolveCoverUrl?: ThCoverUrlResolver;
  preferences?: P extends "audio"
    ? { initialPreferences?: ThAudioPreferences<K>; adapter?: ThAudioPreferencesAdapter<K> }
    : P extends "epub" | "webPub"
    ? {
        initialPreferences?: ThPreferences<K>;
        adapter?: ThPreferencesAdapter<K>;
        readAloud?: { initialPreferences?: ThReadAloudPref<K>; adapter?: ThReadAloudPreferencesAdapter<K> };
      }
    : P extends "divina"
    ? { initialPreferences?: ThPreferences<K>; adapter?: ThPreferencesAdapter<K> }
    : never;
}

// ─── Outer wrapper — selects provider based on profile ────────────────────────

export const StatefulReaderWrapper = ({ profile, plugins, isLoading, preferences, i18n: i18nOptions, mediaElementSetup, audioMseLoaderFactory, resolveCoverUrl, listen, ...props }: ReaderComponentProps<any, any>) => {
  const [resolvedPlugins, setResolvedPlugins] = useState<ThPlugin[] | undefined>(undefined);

  // Divina has no read aloud
  const pendingFactory = listen && profile !== "divina" ? plugins?.listen
    : profile === "epub" ? plugins?.epub
    : profile === "webPub" ? plugins?.webPub
    : profile === "audio" ? plugins?.audio
    : profile === "divina" ? plugins?.divina
    : undefined;

  useEffect(() => {
    if (!pendingFactory) return;
    const result = pendingFactory();
    if (result instanceof Promise) {
      result.then(setResolvedPlugins);
    } else {
      setResolvedPlugins(result);
    }
  }, [pendingFactory]);

  if (pendingFactory && resolvedPlugins === undefined) return null;

  const coverUrl = props.publication?.getCover()?.toURL(props.publication.baseURL);

  if (profile === "audio") {
    return (
      <ThCoverUrlResolverContext.Provider value={ resolveCoverUrl }>
        <ThAudioPreferencesProvider
          devMode={ process.env.NODE_ENV !== "production" }
          initialPreferences={ preferences?.initialPreferences as ThAudioPreferences<any> | undefined }
          adapter={ preferences?.adapter as ThAudioPreferencesAdapter<any> | undefined }
        >
          <ThI18nProvider { ...i18nOptions }>
            <StatefulAudioContent { ...props } coverUrl={ coverUrl } externalLoading={ isLoading ?? false } mediaElementSetup={ mediaElementSetup } audioMseLoaderFactory={ audioMseLoaderFactory } />
          </ThI18nProvider>
        </ThAudioPreferencesProvider>
      </ThCoverUrlResolverContext.Provider>
    );
  }

  const readAloudPreferences = (preferences as ReaderComponentProps<"epub" | "webPub", any>["preferences"])?.readAloud;

  return (
    <ThCoverUrlResolverContext.Provider value={ resolveCoverUrl }>
      <ThPreferencesProvider
        devMode={ process.env.NODE_ENV !== "production" }
        initialPreferences={ preferences?.initialPreferences as ThPreferences<any> | undefined }
        adapter={ preferences?.adapter as ThPreferencesAdapter<any> | undefined }
      >
        <ThReadAloudPreferencesProvider
          initialPreferences={ readAloudPreferences?.initialPreferences as ThReadAloudPref<any> | undefined }
          adapter={ readAloudPreferences?.adapter as ThReadAloudPreferencesAdapter<any> | undefined }
        >
          <ThI18nProvider { ...i18nOptions }>
            { /* Divina has no read aloud */ }
            { listen && profile !== "divina"
              ? <StatefulReadAloudStandaloneContent profile={ profile === "epub" ? "epub" : "webPub" } { ...props } coverUrl={ coverUrl } plugins={ resolvedPlugins } externalLoading={ isLoading ?? false } />
              : <StatefulLoader isLoading={ isLoading ?? false }>
                  <StatefulReaderContent profile={ profile } { ...props } coverUrl={ coverUrl } plugins={ resolvedPlugins } />
                </StatefulLoader>
            }
          </ThI18nProvider>
        </ThReadAloudPreferencesProvider>
      </ThPreferencesProvider>
    </ThCoverUrlResolverContext.Provider>
  );
};

// ─── Audio inner content ──────────────────────────────────────────────────────

interface AudioContentProps {
  publication: Publication;
  localDataKey: string | null;
  positionStorage?: PositionStorage;
  publicationKey?: string | null;
  settingsStorage?: SettingsStorage;
  coverUrl?: string;
  externalLoading: boolean;
  mediaElementSetup?: AudioMediaElementSetup;
  /**
   * Audio profile only: MSE loader factory — see
   * {@link ReaderComponentProps.audioMseLoaderFactory}.
   */
  audioMseLoaderFactory?: AudioMseLoaderFactory;
}

const StatefulAudioContent = ({ publication, localDataKey, positionStorage, publicationKey, settingsStorage, coverUrl, externalLoading, mediaElementSetup, audioMseLoaderFactory }: AudioContentProps) => {
  const { preferences } = useAudioPreferences();
  const themeObject = useAppSelector(state => state.theming.theme);
  const dispatch = useAppDispatch();

  const { coverBlobUrl, coverReady } = useCoverBlobUrl(coverUrl);

  const { themeResolved, setContainerRef } = useTheming<ThemeKeyType>({
    theme: themeObject.audio ?? "auto",
    themeKeys: preferences.theming.themes.keys,
    systemKeys: preferences.theming.themes.systemThemes,
    breakpointsMap: preferences.theming.breakpoints,
    coverUrl: coverBlobUrl,
    autoThemeSource: "cover",
    initProps: {
      ...propsToCSSVars(preferences.theming.icon, { prefix: prefixString("icon") }),
      ...propsToCSSVars(preferences.theming.layout, {
        prefix: prefixString("layout"),
        exclude: ["ui", "compact", "expanded", "progressBar"]
      })
    },
    onCoverThemeGenerated: (themeTokens) => dispatch(setCoverTheme(themeTokens)),
    onBreakpointChange: (breakpoint) => dispatch(setBreakpoint(breakpoint)),
    onContainerBreakpointChange: (breakpoint) => dispatch(setContainerBreakpoint(breakpoint)),
    onColorSchemeChange: (colorScheme) => dispatch(setColorScheme(colorScheme)),
    onContrastChange: (contrast) => dispatch(setContrast(contrast)),
    onForcedColorsChange: (forcedColors) => dispatch(setForcedColors(forcedColors)),
    onMonochromeChange: (isMonochrome) => dispatch(setMonochrome(isMonochrome)),
    onReducedMotionChange: (reducedMotion) => dispatch(setReducedMotion(reducedMotion)),
    onReducedTransparencyChange: (reducedTransparency) => dispatch(setReducedTransparency(reducedTransparency))
  });

  return (
    <StatefulLoader isLoading={ externalLoading || !themeResolved || !coverReady }>
      <Suspense>
        <StatefulPlayer publication={ publication } localDataKey={ localDataKey } positionStorage={ positionStorage } publicationKey={ publicationKey } settingsStorage={ settingsStorage } coverUrl={ coverBlobUrl } containerRefSetter={ setContainerRef } mediaElementSetup={ mediaElementSetup } audioMseLoaderFactory={ audioMseLoaderFactory } />
      </Suspense>
    </StatefulLoader>
  );
};

// ─── Read aloud standalone inner content ──────────────────────────────────────

interface ReadAloudStandaloneContentProps {
  profile: "epub" | "webPub";
  publication: Publication;
  localDataKey: string | null;
  positionStorage?: PositionStorage;
  publicationKey?: string | null;
  settingsStorage?: SettingsStorage;
  readAloud?: ReadAloudConfig;
  plugins?: ThPlugin[];
  coverUrl?: string;
  externalLoading: boolean;
}

// Themed as the audio player, with its own themes and slot
const StatefulReadAloudStandaloneContent = ({ coverUrl, externalLoading, ...props }: ReadAloudStandaloneContentProps) => {
  const { preferences } = usePreferences();
  const { preferences: readAloudPreferences } = useReadAloudPreferences();
  const themeObject = useAppSelector(state => state.theming.theme);
  const dispatch = useAppDispatch();

  const { coverBlobUrl, coverReady } = useCoverBlobUrl(coverUrl);

  const { themes } = readAloudPreferences.standalone.theming;

  const { themeResolved, setContainerRef } = useTheming<ThemeKeyType>({
    theme: themeObject.readAloudStandalone ?? "auto",
    themeKeys: themes.keys,
    systemKeys: themes.systemThemes,
    breakpointsMap: preferences.theming.breakpoints,
    coverUrl: coverBlobUrl,
    autoThemeSource: "cover",
    initProps: {
      ...propsToCSSVars(preferences.theming.icon, { prefix: prefixString("icon") }),
      ...propsToCSSVars(preferences.theming.layout, {
        prefix: prefixString("layout"),
        exclude: ["ui"]
      })
    },
    onCoverThemeGenerated: (themeTokens) => dispatch(setCoverTheme(themeTokens)),
    onBreakpointChange: (breakpoint) => dispatch(setBreakpoint(breakpoint)),
    onContainerBreakpointChange: (breakpoint) => dispatch(setContainerBreakpoint(breakpoint)),
    onColorSchemeChange: (colorScheme) => dispatch(setColorScheme(colorScheme)),
    onContrastChange: (contrast) => dispatch(setContrast(contrast)),
    onForcedColorsChange: (forcedColors) => dispatch(setForcedColors(forcedColors)),
    onMonochromeChange: (isMonochrome) => dispatch(setMonochrome(isMonochrome)),
    onReducedMotionChange: (reducedMotion) => dispatch(setReducedMotion(reducedMotion)),
    onReducedTransparencyChange: (reducedTransparency) => dispatch(setReducedTransparency(reducedTransparency))
  });

  return (
    <StatefulLoader isLoading={ externalLoading || !themeResolved || !coverReady }>
      <Suspense>
        <StatefulReadAloudStandalone { ...props } containerRefSetter={ setContainerRef } />
      </Suspense>
    </StatefulLoader>
  );
};

// ─── Reader inner content ─────────────────────────────────────────────────────

interface ReaderContentProps {
  profile: "epub" | "webPub" | "divina" | undefined | null;
  publication: Publication;
  localDataKey: string | null;
  positionStorage?: PositionStorage;
  publicationKey?: string | null;
  settingsStorage?: SettingsStorage;
  readAloud?: ReadAloudConfig;
  plugins?: ThPlugin[];
  coverUrl?: string;
}

const StatefulReaderContent = ({ profile, publication, plugins, coverUrl, ...props }: ReaderContentProps) => {
  const { preferences, resolveFontLanguage } = usePreferences();
  const themeObject = useAppSelector(state => state.theming.theme);
  const isFXL = useAppSelector(state => state.publication.isFXL);
  // Divina shares the fxl theme slot
  const theme = profile === "epub"
    ? (isFXL ? themeObject.fxl : themeObject.reflow)
    : profile === "divina"
      ? themeObject.fxl
      : ThThemeKeys.light;
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!publication) return;
    const resolvedLang = resolveFontLanguage(
      publication.metadata.languages?.[0],
      getScriptMode(publication.metadata)
    );
    dispatch(setFontLanguage(resolvedLang));
  }, [publication, resolveFontLanguage, dispatch]);

  const { setContainerRef } = useTheming<ThemeKeyType>({
    theme,
    themeKeys: preferences.theming.themes.keys,
    systemKeys: preferences.theming.themes.systemThemes,
    breakpointsMap: preferences.theming.breakpoints,
    coverUrl,
    autoThemeSource: "system",
    initProps: {
      ...propsToCSSVars(preferences.theming.arrow, { prefix: prefixString("arrow") }),
      ...propsToCSSVars(preferences.theming.icon, { prefix: prefixString("icon") }),
      ...propsToCSSVars(preferences.theming.layout, {
        prefix: prefixString("layout"),
        exclude: ["ui"]
      })
    },
    onCoverThemeGenerated: (themeTokens) => dispatch(setCoverTheme(themeTokens)),
    onBreakpointChange: (breakpoint) => dispatch(setBreakpoint(breakpoint)),
    onContainerBreakpointChange: (breakpoint) => dispatch(setContainerBreakpoint(breakpoint)),
    onColorSchemeChange: (colorScheme) => dispatch(setColorScheme(colorScheme)),
    onContrastChange: (contrast) => dispatch(setContrast(contrast)),
    onForcedColorsChange: (forcedColors) => dispatch(setForcedColors(forcedColors)),
    onMonochromeChange: (isMonochrome) => dispatch(setMonochrome(isMonochrome)),
    onReducedMotionChange: (reducedMotion) => dispatch(setReducedMotion(reducedMotion)),
    onReducedTransparencyChange: (reducedTransparency) => dispatch(setReducedTransparency(reducedTransparency))
  });

  switch (profile) {
    case "epub":
      return <Suspense><StatefulEpubReader publication={ publication } { ...props } plugins={ plugins } containerRefSetter={ setContainerRef } /></Suspense>;
    case "divina":
      return <Suspense><StatefulDivinaReader publication={ publication } { ...props } plugins={ plugins } containerRefSetter={ setContainerRef } /></Suspense>;
    case "webPub":
    default:
      return <Suspense><StatefulWebPubReader publication={ publication } { ...props } plugins={ plugins } containerRefSetter={ setContainerRef } /></Suspense>;
  }
};

# Core Hooks API Documentation

## Audio Navigator Hook

Manages audio publication playback and navigation.

```typescript
interface AudioNavigatorLoadProps {
  publication: Publication;
  listeners: AudioNavigatorListeners;
  initialPosition?: Locator;
  preferences?: IAudioPreferences;
  defaults?: IAudioDefaults;
  contentProtection?: IContentProtectionConfig;
  audioContext?: AudioContext;
}

function useAudioNavigator(): {
  AudioNavigatorLoad: (config: AudioNavigatorLoadProps, cb: Function) => void;
  AudioNavigatorDestroy: (cb: Function) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  seek: (time: number) => void;
  jump: (seconds: number) => void;
  skipForward: () => void;
  skipBackward: () => void;
  go: (locator: Locator, animated: boolean, callback: (ok: boolean) => void) => void;
  goLink: (link: Link, animated: boolean, callback: (ok: boolean) => void) => void;
  goForward: (animated: boolean, callback: (ok: boolean) => void) => void;
  goBackward: (animated: boolean, callback: (ok: boolean) => void) => void;
  currentLocator: () => Locator | undefined;
  canGoBackward: () => boolean;
  canGoForward: () => boolean;
  isTrackStart: () => boolean;
  isTrackEnd: () => boolean;
  isPlaying: () => boolean;
  isPaused: () => boolean;
  duration: () => number;
  currentTime: () => number;
  preferencesEditor: PreferencesEditor | undefined;
  getSetting: <K extends keyof AudioSettings>(settingKey: K) => AudioSettings[K] | undefined;
  submitPreferences: (preferences: IAudioPreferences) => Promise<void>;
};
```

**Features:**
- Audio playback control (play, pause, stop, seek, jump)
- Chapter and track navigation
- Position tracking and locator management
- Preferences and settings management

> [!IMPORTANT]
> When using Stateful Components, you must use the hook from the `@edrlab/thorium-web/audio` package so that they all share the same instance, not from `@edrlab/thorium-web/core/hooks`.

## Audio Settings Cache Hook

Provides a stateless cache for audio settings, mapping React state to mutable refs. Values never go stale and do not trigger navigator re-initialization.

```typescript
interface AudioSettings {
  volume: number;
  playbackRate: number;
  preservePitch: boolean;
  skipBackwardInterval: number;
  skipForwardInterval: number;
  skipInterval: number;
  pollInterval: number;
  autoPlay: boolean;
  enableMediaSession: boolean;
}

function useAudioSettingsCache(
  volume: number,
  playbackRate: number,
  preservePitch: boolean,
  skipBackwardInterval: number,
  skipForwardInterval: number,
  skipInterval: number,
  pollInterval: number,
  autoPlay: boolean,
  enableMediaSession: boolean
): React.MutableRefObject<{ settings: AudioSettings }>
```

## Epub Navigator Hook

Manages EPUB navigation and rendering.

```typescript
interface EpubNavigatorLoadProps {
  container: HTMLDivElement | null;
  publication: Publication;
  listeners: EpubNavigatorListeners;
  positionsList?: Locator[];
  initialPosition?: Locator;
  preferences?: IEpubPreferences;
  defaults?: IEpubDefaults;
  injectables?: IInjectablesConfig;
  contentProtection?: IContentProtectionConfig;
}

function useEpubNavigator(): {
  EpubNavigatorLoad: (config: EpubNavigatorLoadProps, cb: Function) => void;
  EpubNavigatorDestroy: (cb: Function) => void;
  goRight: (animated: boolean, callback: (ok: boolean) => void) => void;
  goLeft: (animated: boolean, callback: (ok: boolean) => void) => void;
  goBackward: (animated: boolean, callback: (ok: boolean) => void) => void;
  goForward: (animated: boolean, callback: (ok: boolean) => void) => void;
  goLink: (link: Link, animated: boolean, callback: (ok: boolean) => void) => void;
  go: (locator: Locator, animated: boolean, callback: (ok: boolean) => void) => void;
  navLayout: () => EPUBLayout | undefined;
  currentLocator: () => Locator | undefined;
  firstVisibleElementLocator: () => Promise<Locator | undefined>; // The first block element on screen, with its CSS selector and text, in reflowable resources
  previousLocator: () => Locator | null;
  nextLocator: () => Locator | null;
  currentPositions: () => number[] | undefined;
  canGoBackward: () => boolean | undefined;
  canGoForward: () => boolean | undefined;
  isScrollStart: () => boolean | undefined;
  isScrollEnd: () => boolean | undefined;
  preferencesEditor: PreferencesEditor | undefined;
  getSetting: <K extends keyof EpubSettings>(settingKey: K) => EpubSettings[K];
  submitPreferences: (preferences: IEpubPreferences) => Promise<void>;
  getCframes: () => (FrameManager | FXLFrameManager | undefined)[] | undefined;
  onFXLPositionChange: (cb: (locator: Locator) => void) => void;
  getInstance: () => EpubNavigator | null; // The loaded navigator, e.g. to load the read-aloud navigator on top of it
};
```

**Features:**
- EPUB navigation (forward, backward, by link, by locator, etc.)
- Layout detection and preferences
- Position tracking and locator management
- Frame management for fixed and reflowable layouts

**Example:**
```typescript
const MyEpubReader = ({ publication }) => {
  const {
    EpubNavigatorLoad,
    EpubNavigatorDestroy,
    goLeft,
    goRight
  } = useEpubNavigator();

  useEffect(() => {
    EpubNavigatorLoad({
      container: containerRef.current,
      publication: publication,
      listeners: {
        // Your listeners here
      }
    }, () => console.log("Navigator loaded"));

    return () => {
      EpubNavigatorDestroy(() => console.log("Navigator destroyed"));
    };
  }, [publication]);

  return (
    <button onClick={() => goLeft(true, () => {})}>
      Previous
    </button>
    <div ref={ containerRef }></div>
    <button onClick={() => goRight(true, () => {})}>
      Next
    </button>
  );
};
```

## WebPub Navigator Hook

Manages WebPub navigation and rendering.

```typescript
interface WebPubNavigatorLoadProps {
  container: HTMLDivElement | null;
  publication: Publication;
  listeners: WebPubNavigatorListeners;
  initialPosition?: Locator;
  preferences?: IWebPubPreferences;
  defaults?: IWebPubDefaults;
  injectables?: IInjectablesConfig;
  contentProtection?: IContentProtectionConfig;
}

function useWebPubNavigator(): {
  WebPubNavigatorLoad: (config: WebPubNavigatorLoadProps, cb: Function) => void;
  WebPubNavigatorDestroy: (cb: Function) => void;
  goRight: (animated: boolean, callback: (ok: boolean) => void) => void;
  goLeft: (animated: boolean, callback: (ok: boolean) => void) => void;
  goBackward: (animated: boolean, callback: (ok: boolean) => void) => void;
  goForward: (animated: boolean, callback: (ok: boolean) => void) => void;
  goLink: (link: Link, animated: boolean, callback: (ok: boolean) => void) => void;
  go: (locator: Locator, animated: boolean, callback: (ok: boolean) => void) => void;
  currentLocator: () => Locator | undefined;
  firstVisibleElementLocator: () => Promise<Locator | undefined>; // The first block element on screen, with its CSS selector and text, in reflowable resources
  previousLocator: () => Locator | null;
  nextLocator: () => Locator | null;
  currentPositions: () => number[] | undefined;
  canGoBackward: () => boolean | undefined;
  canGoForward: () => boolean | undefined;
  isScrollStart: () => boolean | undefined;
  isScrollEnd: () => boolean | undefined;
  preferencesEditor: PreferencesEditor | undefined;
  getSetting: <K extends keyof WebPubSettings>(settingKey: K) => WebPubSettings[K];
  submitPreferences: (preferences: IWebPubPreferences) => Promise<void>;
  getCframes: () => (FrameManager | FXLFrameManager | undefined)[] | undefined;
  getInstance: () => ExperimentalWebPubNavigator | null; // The loaded navigator, e.g. to load the read-aloud navigator on top of it
}
```

**Features:**
- WebPub navigation (forward, backward, by link, by locator, etc.)
- Layout detection and preferences
- Position tracking and locator management
- Frame management for fixed and reflowable layouts

## Divina Navigator Hook

Manages Divina navigation and rendering. Divina images are rendered in the host DOM, so there are no frames to observe.

```typescript
interface DivinaNavigatorLoadProps {
  container: HTMLDivElement | null;
  publication: Publication;
  listeners: Partial<DivinaNavigatorListeners>;
  initialPosition?: Locator;
  preferences?: IDivinaPreferences;
  defaults?: IDivinaDefaults;
  contentProtection?: IContentProtectionConfig;
  keyboardPeripherals?: IKeyboardPeripheralsConfig;
}

function useDivinaNavigator(): {
  DivinaNavigatorLoad: (config: DivinaNavigatorLoadProps, cb: Function) => void;
  DivinaNavigatorDestroy: (cb: Function) => void;
  goRight: (animated: boolean, callback: (ok: boolean) => void) => void;
  goLeft: (animated: boolean, callback: (ok: boolean) => void) => void;
  goBackward: (animated: boolean, callback: (ok: boolean) => void) => void;
  goForward: (animated: boolean, callback: (ok: boolean) => void) => void;
  scrollBy: (px: number, animated: boolean, callback: (ok: boolean) => void) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomReset: () => void;
  goLink: (link: Link, animated: boolean, callback: (ok: boolean) => void) => void;
  go: (locator: Locator, animated: boolean, callback: (ok: boolean) => void) => void;
  navLayout: () => Layout | undefined;
  currentLocator: () => Locator | undefined;
  previousLocator: () => Locator | null | undefined;
  nextLocator: () => Locator | null | undefined;
  currentPositions: () => number[] | null | undefined;
  canGoBackward: () => boolean | undefined;
  canGoForward: () => boolean | undefined;
  isScrollStart: () => boolean | undefined;
  isScrollEnd: () => boolean | undefined;
  preferencesEditor: DivinaPreferencesEditor | undefined;
  getSetting: <K extends keyof DivinaSettings>(settingKey: K) => DivinaSettings[K];
  submitPreferences: (preferences: IDivinaPreferences) => Promise<void>;
  getCframes: () => [];
  getScriptMode: () => ScriptMode | undefined;
  timeline: () => Timeline | undefined;
}
```

**Features:**
- Divina navigation (forward, backward, by link, by locator, etc.), paged or scrolled
- Zoom in paged mode, and pixel scrolling in scrolled mode
- Preferences: `scrolled`, `spreads`, `stripWidth`, `quality`, `constraint`, and `backgroundColor` (set by themes)
- Position tracking and locator management – the navigator synthesizes its own positions

## Read Aloud Navigator Hook

Manages read aloud (text-to-speech) on top of a loaded EPUB or WebPub navigator. The `ReadAloudNavigator` from the Readium TS-Toolkit reads utterances with `@readium/speech`, turns pages and highlights what is read.

```typescript
interface ReadAloudNavigatorLoadProps {
  navigator: ConstructorParameters<typeof ReadAloudNavigator>[0]; // The loaded visual navigator
  listeners: ReadAloudListeners;
  preferences?: IReadAloudPreferences;
  defaults?: IReadAloudDefaults;
  engine?: ReadiumSpeechPlaybackEngine;
  provider?: GuidedNavigationProvider;
  positionsList?: SerializedLocator[]; // Gives the utterances' locators their position and total progression
  keepAwake?: boolean; // Keeps the screen awake while playing, true by default
  readFromPointerRules?: ReadFromPointerRule[]; // Content read from its start when pressed, defaultReadFromPointerRules by default
  contextualizationOverrides?: ContextualizationOverrides; // Wording, shapes and placeholders of announcements
  segmentationOverrides?: SegmentationOverrides; // Sentence suppressions and segmenter
  substitutions?: SubstitutionTable; // Rewrites of ASCII imitations of symbols, merged over builtInSubstitutions
}

function useReadAloudNavigator(): {
  ReadAloudNavigatorLoad: (config: ReadAloudNavigatorLoadProps, cb?: Function) => Promise<void>;
  ReadAloudNavigatorDestroy: (cb?: Function) => Promise<void>;
  isLoaded: boolean;
  play: (from?: Locator) => Promise<void>;
  go: (to: Locator) => Promise<boolean>;
  readFromPointer: (event: FrameClickEvent) => Promise<boolean>;
  pause: () => void;
  stop: () => void;
  next: () => Promise<boolean>;
  previous: () => Promise<boolean>;
  state: () => ReadAloudState;
  isDetachable: () => boolean;
  isDetached: () => boolean;
  reattach: () => boolean;
  getVoices: (options?: ReadAloudVoicesOptions) => Promise<ReadiumSpeechVoice[]>;
  getLanguages: () => Promise<string[]>;
  getPublicationLanguages: () => string[];
  preferencesEditor: ReadAloudPreferencesEditor | undefined;
  remotePlayback: RemotePlayback | undefined;
  getSetting: <K extends keyof ReadAloudSettings>(settingKey: K) => ReadAloudSettings[K] | undefined;
  settings: () => Readonly<ReadAloudSettings> | undefined;
  submitPreferences: (preferences: IReadAloudPreferences) => Promise<void>;
};
```

**Features:**
- A single instance shared by every caller; `isLoaded` re-renders components when it is loaded or destroyed
- Loading destroys the previous instance first, and a load superseded by another one is dropped
- Playback by utterance: `next` and `previous` move to the adjacent utterance, there is no time-based seeking
- `go` moves to a locator as `play` does, reading on only when playing, and resolves `false` when there is nothing to read there
- `readFromPointer` starts reading from the utterance under a click or tap, and resolves `false` when it doesn’t handle it: the `readFromPointer` preference is off, or the press isn’t on content read aloud or is on an interactive element
- `remotePlayback` is the `RemotePlayback` object of the media overlays’ audio while they are read, `undefined` with speech
- `isDetachable` tells whether the reader can move away from the spoken text while reading, `true` until loaded; `isDetached` tells whether it did; `reattach` goes back to it and follows it again without changing playback, and returns `false` when nothing is being read
- Voices filtered and sorted by the toolkit (`getVoices({ languages })`); the voice is set with the `voice` preference, and `getSetting("voice")` falls back to the navigator’s own voice when it is unset
- The publication’s languages as voices are loaded for them, the language override in place of the declared one (`getPublicationLanguages()`)
- Errors are logged with `console.warn` instead of thrown

## Read Aloud Settings Cache Hook

Provides a stateless cache for read aloud settings, mapping React state to mutable refs. Values never go stale and do not trigger navigator re-initialization.

```typescript
interface ReadAloudSettingsObject {
  format: ReadAloudSettings["format"] | null;
  interruptions: ReadAloudSettings["interruptions"] | null;
  keepCentered: boolean | null;
  verbosity: ReadAloudSettings["verbosity"] | null;
  language: ReadAloudSettings["language"] | null;
  segmentation: ReadAloudSettings["segmentation"] | null;
  pauseDuration: number | null;
  autoPause: ReadAloudSettings["autoPause"] | null;
  previousStep: ReadAloudSettings["previousStep"] | null;
  nextStep: ReadAloudSettings["nextStep"] | null;
  rate: number | null;
  pitch: number | null;
  volume: number | null;
  utteranceStyle: ReadAloudSettings["utteranceStyle"] | null;
  wordStyle: ReadAloudSettings["wordStyle"] | null;
  voice: ReadAloudSettings["voice"] | null;
  primaryLanguageOverride: string | null;
  mediaOverlay: boolean | null;
  classNames: boolean | null;
}

function useReadAloudSettingsCache(
  format: ReadAloudSettings["format"] | null,
  interruptions: ReadAloudSettings["interruptions"] | null,
  keepCentered: boolean | null,
  verbosity: ReadAloudSettings["verbosity"] | null,
  language: ReadAloudSettings["language"] | null,
  segmentation: ReadAloudSettings["segmentation"] | null,
  pauseDuration: number | null,
  autoPause: ReadAloudSettings["autoPause"] | null,
  previousStep: ReadAloudSettings["previousStep"] | null,
  nextStep: ReadAloudSettings["nextStep"] | null,
  rate: number | null,
  pitch: number | null,
  volume: number | null,
  utteranceStyle: ReadAloudSettings["utteranceStyle"] | null,
  wordStyle: ReadAloudSettings["wordStyle"] | null,
  voice: ReadAloudSettings["voice"] | null,
  languageOverride: string | null,
  mediaOverlay: boolean | null,
  classNames: boolean | null,
  enableMediaSession: boolean | null
): React.MutableRefObject<{ settings: ReadAloudSettingsObject }>
```

## Navigator Context

The EPUB and WebPub readers provide their visual navigator and the read-aloud navigator to Stateful Components, which read them with `useNavigator`.

```typescript
const { visual, media, hasVisual, hasMedia, readAloud, playback, unified } = useNavigator();
```

- `visual` and `media` throw when their navigator isn’t provided. `hasVisual` and `hasMedia` tell whether it is, e.g. for a component shared with read aloud standalone, which has neither.
- `readAloud` returns `null` until the read-aloud navigator is loaded, as it loads after the reader. Disable controls depending on it rather than expecting it.
- `playback` exposes `play`, `pause`, `skipBackward` and `skipForward` of the read-aloud navigator once it is loaded, otherwise of the media navigator. With neither, they do nothing. Playback controls such as `StatefulPlayPauseButton` use it, so they work in both the audio and read-aloud players.

## Media Query Hooks

### useMediaQuery

A base hook for handling media query matches.

```typescript
function useMediaQuery(query: string | null): boolean
```

**Features:**
- Handles media query matching
- Validates query support and format
- Provides real-time updates
- Cleans up event listeners

### useBreakpoints

Manages responsive breakpoints with media queries.

```typescript
type ThBreakpointRange = {
  min: number | null,  // Minimum width in pixels
  max: number | null   // Maximum width in pixels
}

type BreakpointsMap<T> = {
  [key in ThBreakpoints]?: T  // Map of breakpoint values
}

type ThBreakpointsObject = {
  [key in ThBreakpoints]: boolean | null;  // Breakpoint match states
  current: string | null;                  // Current active breakpoint
  ranges: ThBreakpointRanges;              // Breakpoint range definitions
}

function useBreakpoints(
  map: BreakpointsMap<number | null>,
  onChange?: (breakpoint: ThBreakpoints | null) => void
): ThBreakpointsObject
```

Media queries are evaluated after mount, so `current` is `null` until one matches, and `onChange` is only called once a breakpoint is known. A breakpoint restored from a persisted store is therefore not overwritten with `null` on load.

## Accessibility Hooks

### useColorScheme

Detects system color scheme preferences.

```typescript
enum ThColorScheme {
  light = "light",
  dark = "dark"
}

function useColorScheme(
  onChange?: (colorScheme: ThColorScheme) => void
): ThColorScheme
```

### useContrast

Detects system contrast preferences.

```typescript
enum ThContrast {
  none = "no-preference",
  more = "more",
  less = "less",
  custom = "custom"
}

function useContrast(
  onChange?: (contrast: ThContrast) => void
): ThContrast
```

### useForcedColors

Detects if system is using forced colors.

```typescript
function useForcedColors(
  onChange?: (forcedColors: boolean) => void
): boolean
```

### useMonochrome

Detects if system is using monochrome display.

```typescript
function useMonochrome(
  onChange?: (isMonochrome: boolean) => void
): boolean
```

### useReducedMotion

Detects if user prefers reduced motion.

```typescript
function useReducedMotion(
  onChange?: (reducedMotion: boolean) => void
): boolean
```

### useReducedTransparency

Detects if user prefers reduced transparency.

```typescript
function useReducedTransparency(
  onChange?: (reducedTransparency: boolean) => void
): boolean
```

## Utility Hooks

### useObservableCondition

Converts React boolean state to ObservableCondition objects required by Readium Navigator peripherals API, enabling dynamic conditional behavior for keyboard and input peripherals.

```typescript
function useObservableCondition(value: boolean): ObservableCondition
```

### useCoverUrlResolver

Returns a function applying the cover URL resolver provided with `ThCoverUrlResolverContext`, e.g. by `StatefulReaderWrapper`’s `resolveCoverUrl`.

```typescript
type ThCoverUrlResolver = (url: string) => string;

function useCoverUrlResolver(): (url: string | undefined) => string | undefined
```

**Features:**
- Only absolute http(s) URLs are passed to the resolver; relative, `blob:` and other URLs are returned unchanged
- Without a resolver, URLs are returned unchanged
- The returned function keeps its identity when the resolver changes, so an inline resolver doesn’t refetch the cover

### useDocumentTitle

Manages document title.

```typescript
function useDocumentTitle(
  title?: string
): void
```

**Features:**
- Sets document title if truthy

### useFullscreen

Manages fullscreen state and transitions.

```typescript
function useFullscreen(
  onChange?: (isFullscreen: boolean) => void
): {
  isFullscreen: boolean;
  isSupported: boolean;
  handleFullscreen: () => void;
}
```

**Features:**
- Toggles fullscreen mode
- Provides current fullscreen state
- Handles fullscreen change events
- No-op on iOS (Fullscreen API not supported)

### useIsClient

Determines if code is running on client side.

```typescript
function useIsClient(): {
  isClient: boolean;
  isClientRef: React.MutableRefObject<boolean>;
}
```

**Features:**
- Safe hydration handling — `isClient` is `false` during SSR, `true` after mount
- `isClient` state for conditional rendering of client-only UI
- `isClientRef` for reading inside stable callbacks without adding a reactive dep (ref identity is stable; `.current` always reflects the latest value)

### useLocalStorage

Manages local storage with React state synchronization.

```typescript
function useLocalStorage(
  key: string
): {
  localData: any;
  setLocalData: (value: any) => void;
  getLocalData: () => any;
  clearLocalData: () => void;
  cachedLocalData: React.MutableRefObject<any>;
}
```

**Features:**
- Automatically syncs with localStorage
- Provides getter, setter, and clear methods
- Maintains local state and a cached ref of the value
- Handles JSON serialization/deserialization
- Returns the current value and cached ref

### usePrevious

Returns the value a variable had before its last change, or `null` until it first changes.

```typescript
function usePrevious<T>(
  value: T
): T | null
```

**Features:**
- Generic type support
- Changes only when `value` changes, so unrelated re-renders don’t affect it and it is safe as an effect dependency
- `previous !== value` stays true until the next change

> [!IMPORTANT]
> `value` must keep its identity across renders: pass a primitive or a memoized value. A new object on every render counts as a change on every render.

### usePublicationProgress

Computes reading-progress data (position/percentage math, current chapter title) for EPUB/WebPub, decoupled from the real Readium `Timeline` and from TOC tracking. Position/percentage math is derived from `positionsList`/`currentLocation`; the current chapter's identity comes from the real `TimelineItem` supplied by the navigator's `timelineItemChanged` listener.

```typescript
function usePublicationProgress(options: {
  publication: Publication | null;
  getNavigatorTimeline: () => Timeline | undefined;
  currentTimelineItem?: TimelineItem; // from @readium/shared
  currentLocation?: Locator;
  currentPositions?: number[];
  positionsList?: SerializedLocator[];
  onChange?: (progress: Progress) => void;
}): Progress
```

**Features:**
- Computes position ranges, relative/total progression, and positions-left from `positionsList`
- Sources the current chapter's title from the real Timeline via `getNavigatorTimeline()` and `currentTimelineItem`
- Independent of TOC tracking (see `useTocEntryTracking`) and Timeline adjacency (see `useTimelineAdjacency`)

### useTimelineAdjacency

Resolves previous/next chapter via the navigator's real Readium `Timeline` (`Timeline.navigableFrom()`), dispatching to the `adjacentTimelineItems` store slice. Shared by Epub, WebPub, and Audio.

```typescript
function useTimelineAdjacency(getNavigatorTimeline: () => Timeline | undefined): {
  updateAdjacentItems: (item: TimelineItem) => void;
  clearAdjacentItems: () => void;
}
```

### useTocEntryTracking

Resolves/clears the current TOC entry from a `TimelineItem` via `Timeline.tocEntryFor()`, reusing `findTocItemByHref` to map it to the local tree's row id. Pure TOC logic — has no knowledge of Timeline resolution itself; callers pass the `TimelineItem` obtained from the navigator's `timelineItemChanged` listener.

```typescript
function useTocEntryTracking(
  getNavigatorTimeline: () => Timeline | undefined,
  tocTree: TocItem[] | undefined
): {
  updateCurrentTocEntry: (item: TimelineItem) => void;
  clearCurrentTocEntry: () => void;
}
```

### useFonts

Manages font injection and resource management for EPUB/WebPub readers.

```typescript
function useFonts(fontResources?: InjectableFontResources | null): {
  injectFontResources: (resources: InjectableFontResources | null) => void;
  removeFontResources: () => void;
  getAndroidFXLPatch: () => (ILinkInjectable & IBlobInjectable) | null;
}
```

**Features:**
- Injects font resources into the document head
- Manages font resource lifecycle (injection and removal)
- Provides Android FXL-specific font patches
- Handles different font resource types (URL, blob, link)
- Automatic cleanup on unmount or resource changes

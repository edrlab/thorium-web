# Read Aloud Components API Reference

This document details the Read Aloud components, which read EPUB and WebPub publications aloud. They are exported from the `divina`, `epub`, `webpub` and `reader` packages.

They rely on the read-aloud navigator (see [Read Aloud Navigator Hook](../../Core/API/Hooks.md#read-aloud-navigator-hook)), which loads after the reader. Until it has loaded, `useNavigator().readAloud` is `null` and controls depending on it are disabled.

They read the read aloud preferences through `useReadAloudPreferences`, so they must be rendered within a `ThReadAloudPreferencesProvider`, which the reader wrapper renders. Preference paths below are those of the read aloud preferences.

For configuration, see the [Read Aloud customization doc](../../../customization/ReadAloud.md).

## Action

### StatefulReadAloudTrigger

Trigger of the `ThActionsKeys.readAloud` action. It starts read aloud, or stops it when it is active.

**Props:**
- `variant`: Visual variant of the trigger (icon button or overflow menu item)

**Features:**
- Label switching between starting and stopping read aloud
- Keyboard shortcut support

### StatefulReadAloudContainer

Target of the `ThActionsKeys.readAloud` action: the expanded player in the sheet resolved from the action’s `sheet` and `docked` tokens (docked at the end by default).

**Props:**
- `triggerRef`: Reference to the trigger element

**Features:**
- Opens when the mini player is expanded, with a collapse button in its header
- The close button stops read aloud
- Reserves its dock slot only while read aloud is active

## Players

### StatefulReadAloudMiniPlayer

The mini player, in place of the progression in the reader’s bottom bar: the mini player’s actions, cover, title, current chapter, previous chapter / previous sentence / play-pause / next sentence / next chapter, and an expand button and a button stopping read aloud. With type `controlsOnly`, cover, title and chapter are left out, and the playback controls are centered.

**Features:**
- Expand and close buttons, and the actions, are toolbars navigated with arrow keys
- Renders the actions in `actions.miniPlayer.displayOrder`, collapsing them into an overflow menu per `actions.miniPlayer.collapse`
- When narrower than 480px, only the cover shows, the title and chapter staying available to assistive technologies
- Pressing the title or the expand button expands the player
- A region landmark named “Read aloud”, whatever its type

### StatefulReadAloudMiniPlayerProgression

The reader’s progression, shown in the space the mini player leaves after its player actions when `miniPlayer.progression` is `true`. Rendered by the reader’s bottom bar next to `StatefulReadAloudMiniPlayer`.

**Features:**
- Uses the reader’s progression format, in its normal form if it fits, then its compact form, and hides when neither fits
- Measures the space with ResizeObserver, so the mini player’s own sizing and layout are unaffected

### StatefulReadAloudPlayer

The expanded player: `StatefulReadAloudCover`, `StatefulReadAloudMetadata` with `StatefulReadAloudChapter`, `StatefulReadAloudPlaybackControls` and `StatefulReadAloudMediaActions` with `actions.expanded.displayOrder`.

### StatefulReadAloudCover, StatefulReadAloudMetadata, StatefulReadAloudChapter, StatefulReadAloudPlaybackControls

The pieces of the expanded player and of standalone: the cover, the title and authors, the chapter being read, and the previous chapter, previous sentence, play/pause, next sentence and next chapter buttons. They read the read aloud state themselves, so they take no props but the cover’s `ref` and the metadata’s `children`, rendered after the title and authors. The expanded player puts the chapter there, while standalone shows it above its progress bar, as the audio player does.

### StatefulReadAloudPreviousButton, StatefulReadAloudNextButton

The previous and next chapter buttons of the players, moving by `affordances.previous` and `affordances.next` from the text being read (see [Previous and Next Chapter](../../../customization/ReadAloud.md#previous-and-next-chapter)). They move reading to the start of the previous or next item, reading on only when playing, are labelled with its title, else “Previous resource” or “Next resource”, and are disabled when there is none.

```typescript
interface StatefulReadAloudPreviousButtonProps {
  isDisabled?: boolean;
}
```

### StatefulReadAloudStandalone

Read aloud standalone, without a reader, which the reader wrapper renders with `listen`. It reads the publication aloud through a `HeadlessNavigator`, without displaying it, starting from the stored position, which its progress bar, TOC entry and document title show before anything is read, and stores the position of each utterance read. Its settings are stored with the reader’s.

It renders the `standalone.actions.secondary` reader actions in its header and the `standalone.theming.layout` components with the shared [`StatefulPlayerHeader` and `StatefulPlayerLayout`](../../Audio/API/Controls.md#statefulplayerlayout), inside the reader’s docking. The current TOC entry, progress bar and document title follow the position read.

### StatefulReadAloudProgressBar

The standalone progress bar, rendered with [`ThPlaybackProgress`](../../Core/API/Components/Playback.md#thplaybackprogress). Like the audio progress bar over its track, it covers the resource being read by the percentage read, as speech and media overlays report it, without labels: percentages don’t read as a player’s times. Assistive technologies get the percentage as its description, announced while seeking. Seeking moves reading there, reading on only when playing. Hovering shows the timeline’s section at that point, and the `segmented` variant ticks where each section the timeline can place starts.

```typescript
interface StatefulReadAloudProgressBarProps {
  publication: Publication;
  locator?: Locator | null; // The position read
}
```

```typescript
interface StatefulReadAloudStandaloneProps {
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
```

### StatefulReadAloudMediaActions

A player’s actions bar. Renders the actions in `displayOrder` from the plugin `readAloudActions` map. Keys without a component are skipped.

```typescript
interface StatefulReadAloudMediaActionsProps {
  displayOrder: string[];   // e.g. actions.expanded.displayOrder
}
```

## Volume Action

### StatefulReadAloudVolumeTrigger, StatefulReadAloudVolumeContainer

Trigger and container of the `ThReadAloudActionKeys.volume` action. They render the shared [`StatefulVolumeTrigger` and `StatefulVolumeContainer`](../../Audio/API/Controls.md#statefulvolumetrigger-statefulvolumecontainer) with the read-aloud classes (`.thorium_web_readAloudVolume_*`).

**Features:**
- Read the range from `settings.keys.volume` and the range the voice supports
- Disabled until read aloud has loaded, and while it is loading
- The slider is vertical in popovers, horizontal in other sheets

## Rate Action

### StatefulReadAloudRateTrigger, StatefulReadAloudRateContainer

Trigger and container of the `ThReadAloudActionKeys.rate` action. They render the shared [`StatefulPlaybackRateTrigger` and `StatefulPlaybackRateContainer`](../../Audio/API/Controls.md#statefulplaybackratetrigger-statefulplaybackratecontainer) with the read-aloud classes (`.thorium_web_readAloudRate_*`).

**Features:**
- Show the current rate as a label on the button, e.g. `1.5×`
- Render a slider, slider with presets, or number field based on `settings.keys.rate.variant`
- Read the range from `settings.keys.rate` and the range the voice supports
- Disabled until read aloud has loaded, while it is loading, and when the voice can’t change its rate

## Sleep Timer Action

### StatefulReadAloudSleepTimerTrigger, StatefulReadAloudSleepTimerContainer

Trigger and container of the `ThReadAloudActionKeys.sleepTimer` action. They render the shared [`StatefulSleepTimerTrigger` and `StatefulSleepTimerContainer`](../../Audio/API/Controls.md#statefulsleeptimertrigger-statefulsleeptimercontainer) with the read-aloud classes (`.thorium_web_readAloudSleepTimer_*`).

**Features:**
- Render a preset list or duration fields based on `settings.keys.sleepTimer.variant`
- Pause at the end of the chapter or resource with the `"endOfFragment"` and `"endOfResource"` presets, which end once read aloud has paused there
- Show the remaining time as a badge on the button while the timer runs
- Pause read aloud when the timer expires; the countdown runs only while it is playing
- Disabled until read aloud has loaded, and while it is loading

## TOC Action

### StatefulReadAloudTocTrigger, StatefulReadAloudTocContainer

Trigger and container of the `ThReadAloudActionKeys.toc` action. They render the shared [`StatefulPlaybackTocTrigger` and `StatefulPlaybackTocContainer`](../../Audio/API/Controls.md#statefulplaybacktoctrigger-statefulplaybacktoccontainer) with the read-aloud class (`.thorium_web_readAloudToc_button`).

**Features:**
- Reads from the selected entry
- Disabled until read aloud has loaded, and while it is loading

## Reattach Action

### StatefulReadAloudReattachTrigger

Trigger of the `ThReadAloudActionKeys.reattach` action. It has no container.

**Features:**
- Rendered only while the reader is away from the spoken text (`readAloudPlayer.isDetached`)
- Goes back to the spoken text and follows it again, without changing playback

## Remote Playback Action

### StatefulReadAloudRemotePlaybackTrigger

Trigger of the `ThReadAloudActionKeys.remotePlayback` action, casting the audio of media overlays as the audio player does (see `StatefulRemotePlaybackTrigger` in [Audio Controls](../../Audio/API/Controls.md)). It has no container.

**Features:**
- Rendered only while media overlays are read and a device is available: speech plays through no media element
- Its connection is `readAloudPlayer.remotePlaybackState`

## Settings Action

### StatefulReadAloudSettingsTrigger

Trigger of the `ThReadAloudActionKeys.settings` action. Under `ThReadAloudStandaloneContext`, it is titled as the audio player’s settings.

### StatefulReadAloudSettingsContainer

The read-aloud settings.

**Props:**
- `triggerRef`: Reference to the trigger element
- `placement`: Popover placement, `"top"` by default

**Features:**
- Renders the settings in `settings.order`
- Leaves out the components of the voice, highlight, prosody and verbosity groups, which render them themselves
- Switches to the voice, highlight, prosody or verbosity subpanel, with a back button in its header; Escape returns to the main panel
- In popover and modal sheets, subpanels take the main panel’s height, scrolling when taller, so the header stays in place
- Returns to the main panel when closed

### StatefulReadAloudStandaloneSettingsContainer

Standalone’s settings, as `StatefulReadAloudSettingsContainer` with the settings in `standalone.settings.order`, titled as the audio player’s settings. As they open from the header, subpanels take their own height.

## Settings Components

All settings components accept `standalone` (`true` by default), like the [EPUB settings components](./Settings.md). They submit their value to the read-aloud navigator, then store the value it applied in the `readAloudSettings` slice. Changes are ignored until read aloud has loaded, and all but the range settings are disabled until then.

### StatefulReadAloudVoice

A dropdown of the voices for the publication’s main language, or its language override, as filtered and sorted by the TS-Toolkit. It shows the navigator’s own voice until one is chosen.

### StatefulReadAloudAdditionalVoices

A dropdown of voices for each language the publication declares besides its main one, or nothing when it declares only one. They are disabled while media overlays are read.

### StatefulReadAloudLanguageVoice

The dropdown both are built with, for one `language` with its `label`. Voices are stored by publication language, as declared, with the others, and submitted to the navigator as one `voice` preference. `onChange` receives the voice chosen.

### StatefulReadAloudRate, StatefulReadAloudPitch, StatefulReadAloudVolume, StatefulReadAloudPauseDuration

Range settings, rendered according to their `variant` in `settings.keys`. Their range is limited to what the TS-Toolkit supports, and they show the navigator’s value until the user sets one. Rate and pitch are disabled when the current voice doesn’t support changing them. Volume is disabled with media overlays on iOS, which ignores media element volume changes.

### StatefulReadAloudAutoPause, StatefulReadAloudLanguage

Dropdowns of the values supported by the TS-Toolkit. Auto pause disables pausing after each page in scroll mode, and leaves out pausing after each resource in fixed layout, where each resource is a page. Language, which switches voices for passages in other languages, is disabled while media overlays are read.

### StatefulReadAloudPreviousStep, StatefulReadAloudNextStep, StatefulReadAloudStep

Radio groups of the steps supported by the TS-Toolkit, sentence or paragraph, for skipping backward, forward, or both, as the audio skip intervals’ presets. They store `readAloudSettings.previousStep` and `nextStep`, and are disabled while media overlays are read.

### StatefulReadAloudAutoPlay

Standalone’s toggle for continuous play, as the audio player’s. It renders the shared [`StatefulAutoPlay`](../../Audio/API/Settings.md#statefulautoplay) and stores `readAloudSettings.standaloneAutoPlay`, which standalone turns into the navigator’s `autoPause`, so it is not submitted itself and can be changed before read aloud loads. Players in a reader don’t use it: they pause with the auto pause setting.

### StatefulReadAloudLanguageOverride

A dropdown of the languages the TS-Toolkit’s `getLanguages()` lists, after the publication’s declared language. Picking one corrects the publication’s language: the voices listed, and the language its content is spoken in, follow it. It is disabled while media overlays are read, as they are recorded in their own language.

### StatefulReadAloudVerbosity

A dropdown of the verbosity presets supported by the TS-Toolkit, except `custom`.

### StatefulReadAloudNotes, StatefulReadAloudPageBreaks, StatefulReadAloudAbbreviations, StatefulReadAloudGlossary, StatefulReadAloudBibliography

Dropdowns reading notes, page breaks, abbreviation expansions, glossary definitions and bibliography entries never, inline (where they are referenced or appear), or after the sentence. They set the `noteref`, `pagebreak`, `abbreviation`, `glossref` and `biblioref` entries of the TS-Toolkit’s `interruptions` preference, whatever the verbosity. Abbreviations read never are read as written, and inline are replaced with their expansion.

Each renders `StatefulReadAloudInterruption`, which takes the setting key, whose locale strings it uses, and the role it sets:

```typescript
<StatefulReadAloudInterruption settingKey={ ThReadAloudKeys.notes } role="noteref" />
```

### StatefulReadAloudKeepCentered

A switch keeping the sentence being read in the middle of the screen when scrolling. It is disabled in paginated mode.

### StatefulReadAloudVoiceGroup

The voice group: the components in `settings.voice.main`, and an advanced button opening the subpanel when `subPanel` isn’t `null`.

`StatefulReadAloudVoiceGroupContainer` renders the subpanel’s components, from `subPanel`.

### StatefulReadAloudVerbosityGroup

The verbosity group: the components in `settings.verbosity.main`, and an advanced button opening the subpanel when `subPanel` isn’t `null`.

`StatefulReadAloudVerbosityGroupContainer` renders the subpanel’s components, from `subPanel`.

### StatefulReadAloudHighlightGroup

The highlight group: the components in `settings.highlight.main`, and an advanced button opening the subpanel when `subPanel` isn’t `null`. It renders nothing without a visual navigator, as in standalone.

`StatefulReadAloudHighlightGroupContainer` renders the subpanel’s components, from `subPanel`.

### StatefulReadAloudHighlightPresets

A radio group of the highlight presets in `settings.highlight.presets.order`, with icons. Custom is hidden when the subpanel has no style components.

Presets that need word boundaries are hidden when no voice for the publication’s language reports them, and disabled when the current voice doesn’t. A hidden preset that is selected shows as the preset it matches without the word.

### StatefulReadAloudUtteranceStyle, StatefulReadAloudWordStyle

A style dropdown, for the sentence and word highlights. Only the styles the browser supports are offered. The word style doesn’t offer `mask`, is disabled when the current voice doesn’t report word boundaries, and is hidden when no voice for the publication’s language does.

Changing a style switches the highlight presets to custom.

### StatefulReadAloudProsodyGroup

The prosody group: the components in `settings.prosody.main`, and an advanced button opening the subpanel when `subPanel` isn’t `null`.

`StatefulReadAloudProsodyGroupContainer` renders the subpanel’s components, from `subPanel`.

### StatefulReadAloudProsodyPresets

A radio group of the prosody presets in `settings.prosody.presets.order`, with icons. Custom is hidden when the subpanel has no prosody components. Presets pausing after each page or spread are disabled in scroll mode.

Changing the rate, pause duration or auto pause, including from the rate action, switches the prosody presets to custom.

## Hooks

### useReadAloudInit

Manages the read-aloud navigator for a reader or standalone. The EPUB and WebPub readers call it once their visual navigator is set up, `StatefulReadAloudStandalone` with a `HeadlessNavigator`.

```typescript
function useReadAloudInit(props: {
  navigatorReady: boolean;
  config?: ReadAloudConfig; // The reader’s readAloud prop
  getNavigator: () => ReadAloudNavigatorLoadProps["navigator"] | null; // e.g. useEpubNavigator().getInstance
  positionChanged?: (locator: Locator) => void; // Called with the locator of each utterance read
}): void
```

**Features:**
- Loads the navigator when read aloud is activated, with the stored preferences and voice; destroys it when deactivated. It waits for `useReadAloudMetadata` to store the metadata, as the voice is stored per language, so call both
- Keeps `readAloudPlayer.status`, `readAloudPlayer.isDetached` and the current voice’s capabilities up to date
- Keeps `readAloudPlayer.navigation` on the text being read: its chapter, TOC entry and adjacent timeline and reading order items, and while idle those of the navigator’s position, which reading starts from
- Runs the sleep timer countdown
- Recolors the highlight when the reading theme changes
- In a reader, resolves the auto pause of the prosody preset against the layout, pausing after each sentence outside fixed layout
- Pauses where the sleep timer’s end presets set, in a reader in place of the auto pause setting, and ends them once paused there
- Under `ThReadAloudStandaloneContext`, reads with `standalone.verbosity` and `standalone.interruptions`, and pauses as the audio player does, from auto play
- Deactivates read aloud when the reader unmounts

### useReadAloudMetadata

Stores the title, subtitle, authors, cover URL and main language of the publication for the players, as action targets don’t receive the publication.

```typescript
function useReadAloudMetadata(publication: Publication): void
```

### useReadAloudLanguage

Returns the language read aloud uses for the publication: the language override, or the publication’s main language.

```typescript
function useReadAloudLanguage(): string | undefined
```

### useReadAloudState

```typescript
function useReadAloudState(): {
  isActive: boolean;                  // A player is shown
  isExpanded: boolean;                // The expanded player is shown
  setActive: (value: boolean) => void;
  setExpanded: (value: boolean) => void;
  toggleActive: () => void;           // Starts or stops read aloud, as its trigger and shortcut do
}
```

Activating restores the layout read aloud was in when it was stopped (mini or expanded).

### useReadAloudMiniPlayerType

Returns what the mini player shows at the current breakpoint, from enum `ThMiniPlayerTypes` (`withMetadata` or `controlsOnly`).

### useReadAloudSkipLabels

Returns the `skipBackward` and `skipForward` labels of the read aloud players’ skip buttons: previous or next sentence, or paragraph when its step moves by paragraph. Media overlays always read sentence.

### usePlayPauseFocus

Focuses the play/pause button once it is enabled, once per mount. When the page had no user input yet, the player was restored on load rather than started, and focus stays where it is. It never moves focus in standalone, which is the page itself, as in the audio player.

```typescript
function usePlayPauseFocus(isDisabled: boolean): React.RefObject<HTMLButtonElement | null>
```

### useHighlightPresets

Applies highlight presets and resolves styles against the reading theme.

```typescript
function useHighlightPresets(): {
  preset: ThReadAloudHighlightPresetKeys;   // Current preset
  displayedPreset: ThReadAloudHighlightPresetKeys | null; // Current preset, or the one it matches when hidden
  presetKeys: ThReadAloudHighlightPresetKeys[]; // Presets to display
  requiresWordBoundaries: (key: ThReadAloudHighlightPresetKeys) => boolean; // The preset needs word boundaries
  shouldApplyPresets: boolean;              // The presets component is displayed
  getStoredStyle: (key: HighlightStateKey) => ReadAloudDecorationStyle | undefined; // Style as the user picked it
  applyPreset: (preset: ThReadAloudHighlightPresetKeys) => Promise<void>;
  setStyle: (key: HighlightStateKey, value: ReadAloudDecorationStyle) => Promise<void>; // Switches to custom
  applyTheme: () => Promise<void>;          // Recolors the styles for the reading theme
}
```

A style without a tint takes its color from the default highlight theme for the reading theme, by the kind of style (fill, line, text or mask) and its role. The word’s color also depends on the kind of sentence style it is drawn on. See [Highlight Themes](../../../customization/ReadAloud.md#highlight-themes). A tint set in a preset or picked by the user is kept as-is. The navigator receives the styles without contrast adjustment.

## Accessibility

- Playback controls keep a left-to-right order, whatever the UI direction
- The mini player’s expand button is named after the publication and chapter
- The bottom sheet doesn’t trap focus while collapsed
- Dropdowns and radio groups support keyboard navigation

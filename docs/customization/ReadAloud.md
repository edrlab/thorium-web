# Read Aloud

Read aloud reads EPUB and WebPub publications with text-to-speech, highlighting the sentence and word being read and turning pages as it goes. It is built on the TS-Toolkit `ReadAloudNavigator`, which uses `@readium/speech`.

Playback is by utterance, not by time: there is no duration, seek bar or time-based skipping. Skipping moves to the previous or next sentence.

It is configured in three places:

- `actions.keys.readAloud`, in the reader preferences: the reader action that starts read aloud, and where its players show;
- the read aloud preferences: the players’ own actions and the read-aloud settings, see [Read Aloud Preferences](#read-aloud-preferences);
- the reader’s `readAloud` prop: the Guided Navigation provider and speech engine, see [Provider and Engine](#provider-and-engine), and the navigator’s configuration, see [Navigator Configuration](#navigator-configuration).

## Read Aloud Preferences

Read aloud has its own preferences, apart from the reader’s, so that it works the same in a reader and standalone (see [`listen`](../packages/Reader/ReadMe.md)). They are a `ThReadAloudPref` object, `defaultReadAloudPreferences` by default, given to the reader in `preferences.readAloud`, or to a `ThReadAloudPreferencesProvider`. `createReadAloudPreferences` validates them (see [Validation](#validation)):

```tsx
<StatefulReaderWrapper
  { ...props }
  preferences={{
    readAloud: {
      initialPreferences: createReadAloudPreferences({
        ...defaultReadAloudPreferences,
        generateFromMarkup: false
      })
    }
  }}
/>
```

The paths and examples below are those of the read aloud preferences.

## What Is Read

By default, read aloud reads each resource from its markup, ignoring the publication’s [Guided Navigation](https://github.com/readium/guided-navigation) document.

Set `generateFromMarkup` to `false` to read from the Guided Navigation document when the publication has one and its text can be found in the resource, and from the markup otherwise.

```typescript
{
  ...defaultReadAloudPreferences,
  generateFromMarkup: false
}
```

It applies when read aloud starts.

## Reading From a Press

While read aloud is active, clicking or tapping content (text, an image…) reads from there, including in another resource than the one being read, for instance after pausing and turning pages. Presses on empty space, links and other interactive elements, or content that isn’t read, are handled as usual, so turning pages keeps working.

Set `readFromPointer` to `false` to turn this off.

```typescript
{
  ...defaultReadAloudPreferences,
  readFromPointer: false
}
```

It applies when read aloud starts.

## Where Reading Starts

By default, read aloud starts from the first sentence starting on screen, or the one going on at the top when none does.

Set `startInViewport` to `false` to start from the beginning of the current resource instead. It has no effect in fixed layout.

```typescript
{
  ...defaultReadAloudPreferences,
  startInViewport: false
}
```

It applies when read aloud starts.

## Keyboard

While read aloud is active, Space pauses and resumes it instead of turning pages or scrolling. Shift + Space no longer goes back a page in paginated EPUB.

## Navigating While Reading

By default, users can scroll, turn pages and navigate while read aloud is playing. It then stops following what is read until they are back on it, or play, skip, or read from a press. Meanwhile, the reattach action shows in the players to go back to what is read.

Set `detachable` to `false` to lock navigation while read aloud is playing or loading: scrolling, swiping and links in the content, as well as page turns, the table of contents, go to position, and previous/next links in the reader. Read aloud still turns pages as it goes, and pressing content still reads from there. Everything is unlocked when read aloud is paused or stopped.

```typescript
{
  ...defaultReadAloudPreferences,
  detachable: false
}
```

It applies when read aloud starts.

## Keeping the Screen Awake

By default, the screen is kept awake while read aloud is playing, where the browser grants a screen wake lock. `StatefulReadAloudStandalone` displays no text, so it only keeps the screen awake while a synthetic voice reads, as browsers stop speech synthesis once the screen sleeps. A prerecorded voice lets the screen turn off.

Set `keepAwake` to `false` to let the screen turn off as usual:

```typescript
{
  ...defaultReadAloudPreferences,
  keepAwake: false
}
```

It applies when read aloud starts.

## Provider and Engine

The reader’s `readAloud` prop, for the `"epub"` and `"webPub"` profiles, replaces what the TS-Toolkit `ReadAloudNavigator` uses by default. Both are factories, called with the publication each time read aloud starts:

- `provider`: returns the `GuidedNavigationProvider` giving what is read. It replaces the default one, so `generateFromMarkup` is then ignored.
- `engine`: returns the `ReadiumSpeechPlaybackEngine` speaking it, or a promise of it. Defaults to the TS-Toolkit’s Web Speech engine. A new engine is needed on each start, as it is destroyed when read aloud stops. If the promise rejects, read aloud doesn’t start.

```tsx
<StatefulReaderWrapper
  profile="epub"
  publication={ publication }
  localDataKey={ localDataKey }
  readAloud={{
    provider: (publication) => new MyGuidedNavigationProvider(publication),
    engine: (publication) => new MySpeechEngine(publication.metadata.languages)
  }}
/>
```

### Mixing Speech Engines

`@readium/speech`’s `RoutingEngineProvider` gives one engine speaking each utterance with the provider of its voice, for instance speech-server voices for some languages and Web Speech voices for others. Read aloud keeps the same engine when the language changes.

```tsx
import { FallbackEngineProvider, RoutingEngineProvider, SpeechServerEngineProvider, WebSpeechEngineProvider } from "@readium/speech";

<StatefulReaderWrapper
  profile="epub"
  publication={ publication }
  localDataKey={ localDataKey }
  readAloud={{
    engine: async () => {
      const provider = new RoutingEngineProvider({
        providers: [
          new FallbackEngineProvider({
            primary: new SpeechServerEngineProvider({ endpoints: { voices: "…", synthesize: "…", service: "…" } }),
            fallback: new WebSpeechEngineProvider()
          }),
          new WebSpeechEngineProvider()
        ]
      });
      return await provider.createEngine();
    }
  }}
/>
```

- The voice list combines every provider’s voices, and stored `voice` preferences keep the ids `getVoiceId()` returns.
- The order of `providers` decides which one speaks a voice id several of them list.
- `@readium/speech` must be the version the TS-Toolkit navigator uses.

## Navigator Configuration

The reader’s `readAloud` prop also takes values given as they are to the TS-Toolkit `ReadAloudNavigator`, each time read aloud starts:

- `readFromPointerRules`: which content is read from its start (`"container"`) rather than from the pressed utterance (`"exact"`), by Guided Navigation role and an optional CSS selector, when idle, playing, or playing in that content. From the pressed element outwards, the first matching rule decides. Defaults to the TS-Toolkit’s `defaultReadFromPointerRules`.
- `contextualizationOverrides`: the wording, shapes and placeholders of announcements, e.g. “Figure: …”, as `@readium/speech` takes them.
- `segmentationOverrides`: the suppressions and segmenter used to split text into sentences, as `@readium/speech` takes them.
- `substitutions`: rewrites of ASCII imitations of symbols, e.g. “(c)” read as “©”, merged by key over `@readium/speech`’s `builtInSubstitutions`, a `null` rule removing a built-in one.

```tsx
<StatefulReaderWrapper
  profile="epub"
  publication={ publication }
  localDataKey={ localDataKey }
  readAloud={{
    readFromPointerRules: [{ role: "aside", idle: "container", playing: "container" }, ...defaultReadFromPointerRules]
  }}
/>
```

## The Read Aloud Action

`ThActionsKeys.readAloud` starts and stops read aloud. Add it to `reflowOrder`, `fxlOrder` and/or `webPubOrder` like any other action (see [Actions](./Customization.md#actions)). The default shortcut is `Shift + Alt + R`, which starts or stops read aloud like the action’s button.

Once started, read aloud shows a mini player. Its tokens in `actions.keys.readAloud` extend the usual action tokens with `miniPlayer`:

- `miniPlayer.defaultType`: what the mini player shows, from enum `ThMiniPlayerTypes`:
  - `withMetadata`: the cover, title and current chapter, along with the playback controls and actions;
  - `controlsOnly`: only the playback controls, centered, and actions.
- `miniPlayer.breakpoints`: overrides of `defaultType` per breakpoint.
- `miniPlayer.progression`: whether the progression shows after the mini player when it fits. It uses the reader’s progression format (see [Theming](./Theming.md)), falls back to a compact form when it doesn’t fit, and hides when neither fits. The mini player’s own sizing is unaffected.

The mini player shows in place of the progression in the reader’s bottom bar, which stays visible in immersive mode. It expands into the full player (cover, metadata, playback controls and actions) with its expand button or by pressing its title. The full player then opens in the sheet configured in `sheet` and `docked`, like any other action’s container.

For instance, the defaults:

```typescript
[ThActionsKeys.readAloud]: {
  visibility: ThCollapsibilityVisibility.partially,
  shortcut: {
    label: "R",
    keyCombos: [{ keyCode: 82, shift: true, alt: true }]
  },
  miniPlayer: {
    defaultType: ThMiniPlayerTypes.withMetadata,
    breakpoints: {
      [ThBreakpoints.compact]: ThMiniPlayerTypes.controlsOnly
    },
    progression: true
  },
  sheet: {
    defaultSheet: ThSheetTypes.dockedEnd,
    fallbackSheet: ThSheetTypes.popover,
    breakpoints: {
      [ThBreakpoints.compact]: ThSheetTypes.bottomSheet
    }
  },
  snapped: {
    maxHeight: "full-height"
  },
  docked: {
    dockable: ThDockingTypes.end,
    reserved: true,
    dragIndicator: false,
    width: 360,
    minWidth: 320,
    maxWidth: 450
  }
}
```

The full player is docked at the end by default, and its slot is [reserved](./Docking.md#reserved-actions) while read aloud is active. With a single dockable slot, it shows no docker.

## Previous and Next Chapter

Around the previous and next sentence buttons, the players have previous and next chapter buttons. `affordances` sets what each one moves by, with enum `ThNavigationAffordance`, as in audio:

- `toc`: the table of contents entries, the default;
- `timeline`: the timeline items, covering every resource of the reading order;
- `readingOrder`: the resources of the reading order.

```typescript
affordances: {
  previous: ThNavigationAffordance.toc,
  next: ThNavigationAffordance.toc
}
```

They move from the text being read, even when the reader is away from it. Like the table of contents and the progress bar, they move reading there and read on only when playing: paused, it stays paused there, as in audio. While read aloud is idle, as before it first reads, they move from where it would start: what is on screen in a reader, the stored position in standalone. The current chapter the players show follows the same rule.

## Player Actions

`actions` configures the buttons of the players. Use enum `ThReadAloudActionKeys` to reference them: `volume`, `rate`, `sleepTimer`, `settings`, `reattach`, `remotePlayback` and `toc`.

The mini player and the expanded player each have their own display order, and share the same `keys`, while [standalone](#standalone) has its own actions in `standalone.actions`:

```typescript
actions: {
  miniPlayer: {
    displayOrder: [
      ThReadAloudActionKeys.reattach,
      ThReadAloudActionKeys.settings
    ],
    collapse: true
  },
  expanded: {
    displayOrder: [
      ThReadAloudActionKeys.reattach,
      ThReadAloudActionKeys.volume,
      ThReadAloudActionKeys.sleepTimer,
      ThReadAloudActionKeys.settings
    ]
  },
  keys: {
    [ThReadAloudActionKeys.volume]: defaultReadAloudVolumeAction,
    [ThReadAloudActionKeys.rate]: defaultReadAloudRateAction,
    [ThReadAloudActionKeys.sleepTimer]: defaultReadAloudSleepTimerAction,
    [ThReadAloudActionKeys.settings]: defaultReadAloudSettingsAction,
    [ThReadAloudActionKeys.reattach]: defaultReadAloudReattachAction,
    [ThReadAloudActionKeys.remotePlayback]: defaultReadAloudRemotePlaybackAction,
    [ThReadAloudActionKeys.toc]: defaultReadAloudTocAction
  }
}
```

The mini player’s and standalone header’s `collapse` work like the [collapsibility of reader actions](./Customization.md#collapsibility-and-visibility). The mini player’s is `true` by default: the actions take the space left in it, and those that don’t fit move to an overflow menu, depending on their `visibility`.

Standalone uses the audio player’s tokens and shortcuts: `Shift + Alt + R` for the rate, `T` for the table of contents, `S` for the sleep timer and `P` for the settings, with `Shift + Alt`. They are only registered in standalone, so they never conflict with the reader’s shortcuts, and only for actions in a display order, as in the audio player. The players in a reader have none by default.

The rate action is disabled when the current voice can’t change its rate. Its popover is configured with the `rate` settings key, see [Keys](#keys). With media overlays, the volume action is hidden on iOS, which ignores media element volume changes, as in the audio player, and the volume setting is disabled, as pitch is for voices that can’t change it. The reattach action is only shown while the reader is away from what is read, so it never shows when `detachable` is `false`. It has no shortcut by default; one set in its key works like the other actions’. The remote playback action casts the audio of media overlays, as in the audio player, so it only shows while they are read and the browser finds a device: speech plays through no media element. Standalone’s header shows it by default.

Each key accepts the tokens of reader actions or of audio primary actions, so a key can use either `popover` or `compactPopover` (see [`fallbackSheet`](./Docking.md#fallbacksheet)). By default, volume and rate use `compactPopover`, while the settings use `popover`, as its header holds the back button of the voice, highlight, prosody and verbosity subpanels.

An action opened from the expanded player can’t use `bottomSheet` at a breakpoint where the player itself is a popover, modal or fullscreen sheet: these make everything outside them inert, including the bottom sheet. Use `bottomSheet` only where the player is docked or a bottom sheet too.

## Publication Metadata

`publicationMetadata.order` orders the metadata of the expanded player and of standalone, as the audio player’s does, using enum `ThAudioPublicationMetadataComponent`: one title variant (`title`, `titleWithSubtitle` or `subtitleWithTitle`), optionally with `authors` before or after it. It shows the title with its subtitle by default:

```typescript
publicationMetadata: {
  order: [
    ThAudioPublicationMetadataComponent.titleWithSubtitle
  ]
}
```

## Standalone

Standalone is read aloud without the publication on screen (see [`listen`](../packages/Reader/ReadMe.md)). Everything specific to it is in `standalone`, shaped like the [audio player](./audio/Customization.md)’s equivalents: its actions, settings, layout and themes. Its back link, docking and breakpoints are the reader’s, and its settings values are read aloud’s, so they carry over from the reader.

### Actions

Like the audio player, standalone splits its actions between the media actions (`primary`) and its header (`secondary`), each with its own `keys` and shortcuts. Header actions are resolved in the plugins’ `actions`, where `createReadAloudStandaloneDefaultPlugin` registers remote playback and the settings:

```typescript
standalone: {
  actions: {
    primary: {
      displayOrder: [
        ThReadAloudActionKeys.volume,
        ThReadAloudActionKeys.rate,
        ThReadAloudActionKeys.toc,
        ThReadAloudActionKeys.sleepTimer
      ],
      keys: {
        [ThReadAloudActionKeys.volume]: defaultReadAloudStandaloneVolumeAction,
        [ThReadAloudActionKeys.rate]: defaultReadAloudStandaloneRateAction,
        [ThReadAloudActionKeys.toc]: defaultReadAloudStandaloneTocAction,
        [ThReadAloudActionKeys.sleepTimer]: defaultReadAloudStandaloneSleepTimerAction
      }
    },
    secondary: {
      displayOrder: [
        ThReadAloudActionKeys.remotePlayback,
        ThReadAloudActionKeys.settings
      ],
      collapse: {
        [ThBreakpoints.compact]: 2,
        [ThBreakpoints.medium]: 3
      },
      keys: {
        [ThReadAloudActionKeys.remotePlayback]: defaultReadAloudRemotePlaybackAction,
        [ThReadAloudActionKeys.settings]: defaultReadAloudStandaloneSettingsAction
      }
    }
  }
}
```

The header’s `collapse` shows at most 2 actions at the compact breakpoint and 3 at the medium one, as the audio player’s.

### Settings

`standalone.settings.order` orders the standalone settings. They are the audio player’s, theme, skip steps and auto play, with the voice group: the theme uses the [standalone themes](#themes), the skip steps are those of [Display Order](#display-order), and auto play, enabled by default, goes on from one chapter to the next. Disabled, standalone pauses where the next button goes, as `affordances.next` sets (see [Previous and Next Chapter](#previous-and-next-chapter)), as the audio player does. Standalone pauses only there: the auto pause setting and the prosody presets’ pauses apply to the players in a reader.

```typescript
standalone: {
  settings: {
    order: [
      ThSettingsKeys.theme,
      ThReadAloudKeys.voiceGroup,
      ThReadAloudKeys.previousStep,
      ThReadAloudKeys.nextStep,
      ThReadAloudKeys.autoPlay
    ]
  }
}
```

Standalone has no verbosity settings, as nothing is on screen for content to refer to:

- `standalone.verbosity` sets what it reads, with one of the TS-Toolkit’s verbosity presets except `custom`, for reflowable (`reflow`) and fixed-layout (`fxl`) publications. By default, reflowable publications are read at `none`, without asides, figures, images or tables, and fixed-layout ones at `few`, so that their images, such as the panels of a comic, are read.
- `standalone.interruptions` sets how notes (`noteref`), page breaks (`pagebreak`), abbreviations (`abbreviation`), glossary (`glossref`) and bibliography (`biblioref`) references are read: `never`, `inline` where they interrupt the text, or `after` the sentence. By default, only abbreviations are, followed by their expansion: the others make sense only announced, as a footnote is.

```typescript
standalone: {
  verbosity: {
    reflow: "none",
    fxl: "few"
  },
  interruptions: {
    noteref: "never",
    pagebreak: "never",
    abbreviation: "after",
    glossref: "never",
    biblioref: "never"
  }
}
```

### Layout

`standalone.theming.layout` orders the components of the single-column (`compact`) and two-column (`expanded`) layouts, using enum `ThReadAloudStandaloneComponent`, as the audio player’s `theming.layout`:

- `cover`: cover image
- `metadata`: the publication’s metadata, in the order of [`publicationMetadata`](#publication-metadata)
- `playbackControls`: previous, play/pause and next
- `progressBar`: where reading is in the resource being read, to seek elsewhere in it, by percentage
- `mediaActions`: the actions in `standalone.actions.primary.displayOrder`

```typescript
standalone: {
  theming: {
    layout: {
      compact: {
        order: [
          ThReadAloudStandaloneComponent.cover,
          ThReadAloudStandaloneComponent.metadata,
          ThReadAloudStandaloneComponent.playbackControls,
          ThReadAloudStandaloneComponent.progressBar,
          ThReadAloudStandaloneComponent.mediaActions
        ]
      },
      expanded: {
        start: [
          ThReadAloudStandaloneComponent.cover,
          ThReadAloudStandaloneComponent.metadata
        ],
        end: [
          ThReadAloudStandaloneComponent.playbackControls,
          ThReadAloudStandaloneComponent.progressBar,
          ThReadAloudStandaloneComponent.mediaActions
        ]
      }
    }
  }
}
```

The layout is `compact` while it fits the screen, and `expanded` otherwise, as in the [audio player](./audio/Customization.md#layout).

### Progress Bar

`standalone.theming.layout.progressBar.variant`, using enum `ThReadAloudProgressBarVariant`, is `segmented` by default: the progress bar shows a tick where each section of the resource starts, when the timeline can place it. `normal` shows none.

```typescript
standalone: {
  theming: {
    layout: {
      progressBar: {
        variant: ThReadAloudProgressBarVariant.normal
      }
    }
  }
}
```

### Themes

`standalone.theming.themes` configures the standalone themes, as the audio player’s `theming.themes`: `readAloudStandaloneOrder` orders them, `keys` holds their tokens and `systemThemes` the ones `auto` follows. Like the audio player’s, they are light and dark by default, and `auto` takes its colors from the cover, else follows the system. The theme picked is standalone’s own, apart from the reader’s:

```typescript
standalone: {
  theming: {
    themes: {
      readAloudStandaloneOrder: [
        "auto",
        ThThemeKeys.light,
        ThThemeKeys.dark
      ],
      systemThemes: {
        light: ThThemeKeys.light,
        dark: ThThemeKeys.dark
      },
      keys: {
        [ThThemeKeys.light]: lightTheme,
        [ThThemeKeys.dark]: darkTheme
      }
    }
  }
}
```

## Settings

`settings` configures the settings. Use enum `ThReadAloudKeys` to reference them.

### Display Order

The `order` array controls which settings are shown, and in what order:

```typescript
settings: {
  order: [
    ThReadAloudKeys.voiceGroup,
    ThReadAloudKeys.prosodyGroup,
    ThReadAloudKeys.highlightGroup,
    ThReadAloudKeys.verbosityGroup
  ]
}
```

- `voiceGroup`: the voice, with a subpanel for the language override, voice, additional voices, volume, pitch and language, see [Voice](#voice).
- `prosodyGroup`: the prosody presets, with a subpanel for the rate, pause duration and auto pause, see [Prosody](#prosody).
- `highlightGroup`: the highlight presets, with a subpanel for the highlight styles and keeping the sentence centered, see [Highlight](#highlight).
- `verbosityGroup`: the verbosity, with a subpanel for the verbosity, abbreviations, notes, glossary, bibliography and page breaks, see [Verbosity](#verbosity).

The skip backward and forward buttons move by sentence by default. These settings change it, and are only in [standalone’s](#settings) default order:

- `previousStep` and `nextStep`: whether skipping backward and forward moves by sentence or by paragraph, each on its own;
- `step`: both at once.

Use either `step` or the pair `previousStep` and `nextStep`, not both. The buttons’ labels follow the step. Media overlays move by their own fragments, so these settings are disabled while they are read.

The options of these settings come from what the TS-Toolkit supports. The segmentation (by sentence) and the text format (plain) are pinned by Thorium and aren’t offered as settings. Sentences split across elements are joined in fixed layout only.

### Keys

The `keys` object configures some of the settings.

`rate`, `pitch`, `volume` and `pauseDuration` accept a `ThSettingsRangePrefRequired` object, like [audio range settings](./audio/Settings.md#range-settings). `rate` configures both the prosody settings and the popover of the rate action, `sliderWithPresets` from 0.75× to 2× by default, as the audio player’s playback rate:

- `variant`: `slider`, `incrementedSlider`, or `numberField`. `rate` also supports `sliderWithPresets`.
- `range`, `step`, `placeholder`, and `presets` for `sliderWithPresets`.

The range is limited to what the TS-Toolkit supports. `pauseDuration` is in milliseconds.

`sleepTimer` configures the sleep timer action, like the [audio sleep timer](./audio/Settings.md#sleep-timer). Its `"endOfFragment"` and `"endOfResource"` presets pause as in the audio player: where the next button goes (see [Previous and Next Chapter](#previous-and-next-chapter)), or at the end of the resource. In a reader, they replace the auto pause setting until read aloud has paused there.

For instance:

```typescript
settings: {
  keys: {
    [ThReadAloudKeys.rate]: {
      variant: ThSettingsRangeVariant.sliderWithPresets,
      range: [0.5, 3],
      step: 0.05,
      placeholder: ThSettingsRangePlaceholder.range,
      presets: [0.75, 1, 1.25, 1.5, 2]
    },
    [ThReadAloudKeys.sleepTimer]: {
      variant: ThSettingsTimerVariant.presetList,
      presets: [15, 30, 45, 60, 90]
    }
  }
}
```

### Voice

`settings.voice` configures the voice group, like the [text group](./Settings.md#text-optional). Use enum `ThReadAloudVoiceKeys` to reference its components:

- `voice`: a list of the voices for the publication’s main language, sorted by the TS-Toolkit. When the publication has media overlays, it starts with “Prerecorded voice”, picked by default, which reads them in place of speech. The choice is stored for the publication only;
- `additionalVoices`: a collapsed “Additional languages” section with a list of voices for each other language of the publication, rendered only when its metadata declares several. Content in a language without a voice chosen is spoken with one the navigator picks;
- `volume`, `pitch`: ranges, see [Keys](#keys);
- `language`: whether to switch voices for passages in another language;
- `languageOverride`: the language the publication is actually in, when its metadata is wrong. It lists the languages the browser has voices for, and only loads the voices of the one picked. It is stored for the publication only, never carried over to another.

Its options are the same as the highlight group’s, without presets:

- `main`: the components shown in the settings’ main panel. Defaults to the voice.
- `subPanel`: the components shown in the voice subpanel, opened with the group’s advanced button. Defaults to the language override, voice, additional voices, volume, pitch and language. Set it to `null` to remove the subpanel.
- `header`: the header of the subpanel, from enum `ThSheetHeaderVariant`. Defaults to `previous`, a back button.

```typescript
settings: {
  voice: {
    header: ThSheetHeaderVariant.previous,
    main: [ThReadAloudVoiceKeys.voice],
    subPanel: [
      ThReadAloudVoiceKeys.languageOverride,
      ThReadAloudVoiceKeys.voice,
      ThReadAloudVoiceKeys.additionalVoices,
      ThReadAloudVoiceKeys.volume,
      ThReadAloudVoiceKeys.pitch,
      ThReadAloudVoiceKeys.language
    ]
  }
}
```

### Highlight

`settings.highlight` configures the highlight group, like the [spacing group](./Settings.md#spacing-optional). Use enum `ThReadAloudHighlightKeys` to reference its components: `highlightPresets`, `utteranceStyle`, `wordStyle` and `keepCentered`.

- `main`: the components shown in the settings’ main panel. Defaults to the presets.
- `subPanel`: the components shown in the highlight subpanel, opened with the group’s advanced button. Defaults to the presets, the sentence and word styles, then keeping the sentence centered. Set it to `null` to remove the subpanel.
- `header`: the header of the subpanel, from enum `ThSheetHeaderVariant`. Defaults to `previous`, a back button.
- `presets`: the highlight presets. Defaults to the ones below.
- `themes`: the highlight themes, giving the presets their colors. Defaults to `defaultReadAloudHighlightThemes`, see [Highlight Themes](#highlight-themes).

Presets set the sentence and word styles, using enum `ThReadAloudHighlightPresetKeys`:

- `authored`: applies the class names of the publication’s media overlays, in place of the styles. It is shown only for fixed-layout EPUB with media overlays declaring an `activeClass`, picked by default, and disabled when a synthetic voice is picked, the stored preset showing and applying instead. It can’t be set in `keys`, and the choice is stored for the publication only;
- `sentenceAndWord`: highlights the sentence and the word;
- `sentence`: highlights the sentence only;
- `word`: highlights the word only;
- `mask`: dims everything but the sentence, and highlights the word;
- `none`: highlights nothing. It can’t be set in `keys`, as it has nothing to configure, but can be ordered or removed like the others;
- `custom`: selected automatically when the user changes a style in the subpanel. It isn’t configured in `keys`, and is hidden when the subpanel has no style components.

A preset needs word boundaries when, without its word style, it highlights nothing or matches another preset. With the defaults, these are `sentenceAndWord` and `word`. They are hidden when no voice for the publication’s language reports word boundaries, e.g. on Android, and disabled when the current voice doesn’t. Media overlays always offer them, their text ranges being highlighted as words.

```typescript
settings: {
  highlight: {
    header: ThSheetHeaderVariant.previous,
    main: [ThReadAloudHighlightKeys.highlightPresets],
    subPanel: [
      ThReadAloudHighlightKeys.highlightPresets,
      ThReadAloudHighlightKeys.utteranceStyle,
      ThReadAloudHighlightKeys.wordStyle,
      ThReadAloudHighlightKeys.keepCentered
    ],
    presets: {
      order: [
        ThReadAloudHighlightPresetKeys.authored,
        ThReadAloudHighlightPresetKeys.sentenceAndWord,
        ThReadAloudHighlightPresetKeys.sentence,
        ThReadAloudHighlightPresetKeys.word,
        ThReadAloudHighlightPresetKeys.mask,
        ThReadAloudHighlightPresetKeys.none,
        ThReadAloudHighlightPresetKeys.custom
      ],
      keys: {
        [ThReadAloudHighlightPresetKeys.sentenceAndWord]: {
          utteranceStyle: { type: DecorationStyleType.Highlight },
          wordStyle: { type: DecorationStyleType.Highlight }
        },
        [ThReadAloudHighlightPresetKeys.sentence]: {
          utteranceStyle: { type: DecorationStyleType.Highlight },
          wordStyle: false
        },
        [ThReadAloudHighlightPresetKeys.word]: {
          utteranceStyle: false,
          wordStyle: { type: DecorationStyleType.Highlight }
        },
        [ThReadAloudHighlightPresetKeys.mask]: {
          utteranceStyle: { type: DecorationStyleType.Mask },
          wordStyle: { type: DecorationStyleType.Highlight }
        }
      }
    }
  }
}
```

A style is a `BuiltinDecorationStyle` from `@readium/navigator`, without `enforceContrast`, or `false` for none: its `type`, and optionally its `tint`, `layout`, `width` and `expand`. A style without a `tint` takes the highlight theme’s color. The word style can’t be `mask`, and is disabled when the current voice doesn’t report word boundaries. A word underline on an underlined sentence is drawn with a `thickness` of 3 pixels, unless its style sets one, so that the word stands out from the sentence’s underline.
Unlike other presets, highlight presets apply even when `highlightPresets` isn’t displayed: the highlight starts from the stored preset, `sentenceAndWord` by default, so that the highlight theme colors it, and changes in the subpanel build on it.

`keepCentered` keeps the sentence being read in the middle of the screen when scrolling, instead of following it once it goes out of view. It is not displayed for fixed-layout publications.

#### Highlight Themes

A highlight theme declares its colors for every reading theme, since the same highlight has to work on whichever reading theme is applied. The highlight changes with the reading theme of reflowable publications. Fixed-layout and WebPub content keeps its own colors whatever the reading theme, so its highlights always take the `light` colors. A color the user picks in the subpanel is used as-is, whatever the theme.

- `default`: the highlight theme in use, from enum `ThReadAloudHighlightThemeKeys` or your own key;
- `keys`: the highlight themes. Each one is a `ThReadAloudHighlightTheme<K>`: a `ThReadAloudHighlightColors` for every reading theme key in `theming.themes.keys`, custom keys included.

`ThReadAloudHighlightColors` declares colors by kind of style: highlights are fills, underlines and outlines are lines, and text colors are text. Like a design system’s colors meant to sit on another color (`onPrimary`, `onSurface`…), every color is declared for what it is drawn on:

- `utterance`: the sentence, drawn on the page: `fill`, `line`, `text`, and `mask`;
- `word`: the word, drawn on top of the sentence, has a `fill`, `line` and `text`, each with a color for each kind of sentence style under it:
  - `onPage`: the sentence has no style or is masked, which leaves the sentence itself untouched;
  - `onFill`: the sentence is highlighted;
  - `onLine`: the sentence is underlined or outlined;
  - `onText`: the sentence has a text color.

Nothing is computed: a word outline on a highlighted sentence takes `word.line.onFill`, a word highlight on an underlined sentence `word.fill.onLine`, so that the sentence’s line stays visible on it.

```typescript
settings: {
  highlight: {
    themes: {
      default: ThReadAloudHighlightThemeKeys.default,
      keys: {
        [ThReadAloudHighlightThemeKeys.default]: {
          [ThThemeKeys.light]: {
            utterance: { fill: "#fff44f", line: "#eb66a0", text: "#ba517f", mask: "#ffffff99" },
            word: {
              fill: { onPage: "#ff6fae", onFill: "#ff6fae", onLine: "#fff44f", onText: "#fff44f" },
              line: { onPage: "#389fc2", onFill: "#3493b4", onLine: "#389fc2", onText: "#389fc2" },
              text: { onPage: "#2d7f9c", onFill: "#29748e", onLine: "#2d7f9c", onText: "#2d7f9c" }
            }
          },
          // ... every other reading theme
        }
      }
    }
  }
}
```

A highlight renders its text in black or white, whatever the reading theme’s text color.

Colors are passed to the navigator without contrast adjustment, so the ones you declare are used as-is. `@readium/helpers` provides `checkContrast` and `adjustColorForContrast` to check them.

The default highlight theme is built from highlighter inks, and its colors are generated by a script, see [Default Highlight Theme](./HighlightThemes.md).

### Prosody

`settings.prosody` configures the prosody group, like the highlight group. Use enum `ThReadAloudProsodyKeys` to reference its components:

- `prosodyPresets`: the prosody presets;
- `rate`, `pauseDuration`: ranges, see [Keys](#keys);
- `autoPause`: pause after each sentence, paragraph, page, spread, resource or chapter. Spreads only apply to fixed layout, where each resource is a page, so pausing after each resource isn’t offered there and a preset’s pauses after each resource become pauses after each page. Pausing after each page isn’t available in scroll mode.

Its options are the same as the highlight group’s:

- `main`: the components shown in the settings’ main panel. Defaults to the presets.
- `subPanel`: the components shown in the prosody subpanel, opened with the group’s advanced button. Defaults to the presets, then the rate, pause duration and auto pause. Set it to `null` to remove the subpanel.
- `header`: the header of the subpanel, from enum `ThSheetHeaderVariant`. Defaults to `previous`, a back button.
- `presets`: the prosody presets. Defaults to the ones below.

Presets set the rate, pause duration and auto pause, using enum `ThReadAloudProsodyPresetKeys`:

- `default`: the defaults of the TS-Toolkit, a rate of 1, a 300ms pause and no auto pause. Its values always come from the TS-Toolkit, so it can’t be set in `keys`, and isn’t meant to be: use another preset for your own values. It can be ordered or removed like the others;
- `slow`: a rate of 0.75, with an 800ms pause;
- `fast`: a rate of 1.15, with a 300ms pause;
- `autoPause`: pauses after each sentence, or after the page or spread on screen in fixed layout, at the default rate and pause duration;
- `custom`: selected automatically when the user changes the rate, pause duration or auto pause, including from the rate action. It isn’t configured in `keys`, and is hidden when the subpanel has no prosody components.

A value a preset leaves out uses the TS-Toolkit’s default. An auto pause of `spread` pauses after the pages on screen in fixed layout, one or two, and after each sentence otherwise. A preset pausing after each page or spread is disabled in scroll mode.

```typescript
settings: {
  prosody: {
    header: ThSheetHeaderVariant.previous,
    main: [ThReadAloudProsodyKeys.prosodyPresets],
    subPanel: [
      ThReadAloudProsodyKeys.prosodyPresets,
      ThReadAloudProsodyKeys.rate,
      ThReadAloudProsodyKeys.pauseDuration,
      ThReadAloudProsodyKeys.autoPause
    ],
    presets: {
      order: [
        ThReadAloudProsodyPresetKeys.default,
        ThReadAloudProsodyPresetKeys.slow,
        ThReadAloudProsodyPresetKeys.fast,
        ThReadAloudProsodyPresetKeys.autoPause,
        ThReadAloudProsodyPresetKeys.custom
      ],
      keys: {
        [ThReadAloudProsodyPresetKeys.slow]: {
          rate: 0.85,
          pauseDuration: 500
        },
        [ThReadAloudProsodyPresetKeys.fast]: {
          rate: 1.25,
          pauseDuration: 150
        },
        [ThReadAloudProsodyPresetKeys.autoPause]: {
          autoPause: ReadAloudAutoPause.spread
        }
      }
    }
  }
}
```

The presets are only applied when `prosodyGroup` is in `order` and `prosodyPresets` is in its `main` or `subPanel`.

### Verbosity

`settings.verbosity` configures the verbosity group, like the voice group. Use enum `ThReadAloudVerbosityKeys` to reference its components:

- `verbosity`: what is read, e.g. whether asides, figures, images or tables are, and how content is announced from its role, such as figures, chapters or headings. Its values are the TS-Toolkit’s verbosity presets, and aren’t configurable. It is kept separately for reflowable and fixed-layout publications, like the reading theme. It defaults to `none`, and the TS-Toolkit’s `custom` isn’t offered;
- `notes`: whether notes are read never, where they are referenced, or after the sentence referencing them, after by default;
- `pageBreaks`: whether page breaks are read never, where they appear, or after the sentence they appear in, never by default;
- `abbreviations`: whether abbreviations are read as written, replaced with their expansion, or followed by it, followed by default;
- `glossary`: whether the definitions of glossary references are read never, where they are referenced, or after the sentence, never by default;
- `bibliography`: whether the entries of bibliographic references are read never, where they are referenced, or after the sentence, never by default.

These are set apart from verbosity: changing one doesn’t change the other. Expansions, definitions and entries are read when the publication provides them, such as an `abbr` with a `title`, or a glossary or bibliography in the same document.

Its options are the same as the voice group’s:

- `main`: the components shown in the settings’ main panel. Defaults to the verbosity.
- `subPanel`: the components shown in the verbosity subpanel, opened with the group’s advanced button. Defaults to the verbosity, abbreviations, notes, glossary, bibliography and page breaks. Set it to `null` to remove the subpanel.
- `header`: the header of the subpanel, from enum `ThSheetHeaderVariant`. Defaults to `previous`, a back button.

```typescript
settings: {
  verbosity: {
    header: ThSheetHeaderVariant.previous,
    main: [ThReadAloudVerbosityKeys.verbosity],
    subPanel: [
      ThReadAloudVerbosityKeys.verbosity,
      ThReadAloudVerbosityKeys.abbreviations,
      ThReadAloudVerbosityKeys.notes,
      ThReadAloudVerbosityKeys.glossary,
      ThReadAloudVerbosityKeys.bibliography,
      ThReadAloudVerbosityKeys.pageBreaks
    ]
  }
}
```

## Validation

`createReadAloudPreferences` warns, without throwing, when:

- a key in a player’s `displayOrder` has no entry in `actions.keys`;
- a key in `standalone.actions.primary.displayOrder` or `standalone.actions.secondary.displayOrder` has no entry in its `keys`;
- a theme in `standalone.theming.themes.readAloudStandaloneOrder` has no entry in its `keys`, except `auto`;
- `publicationMetadata.order` has more than one title variant, keeping the first;
- `settings.order` or `standalone.settings.order` has both `step` and `previousStep` or `nextStep`;
- a preset in `highlight.presets.order` has no entry in its `keys`, except `none` and `custom`;
- a preset in `prosody.presets.order` has no entry in its `keys`, except `default` and `custom`;
- `highlight.themes.default` has no entry in `highlight.themes.keys`;
- a range preset can’t be reached with its `range` and `step`.

## Extending Read Aloud

Read aloud accepts custom actions and settings, declared with the `readAloudAction`, `readAloud`, `readAloudVoice`, `readAloudHighlight`, `readAloudProsody` and `readAloudVerbosity` customizable keys (see [Custom Action Keys](./HandlingPreferences.md#custom-action-keys)).

- **Actions:** add your key to the display order of either player, configure its tokens in `actions.keys`, and register its Trigger/Target pair in the `readAloudActions` map of a plugin.
- **Settings:** add your key to `settings.order`, and register its component in the `settings` map of a plugin. Its entry in `settings.keys` is typed as a range setting. Its value lives in your own state, as the `readAloudSettings` slice only holds built-in preferences.
- **Voice components:** add your key to `settings.voice.main` or `subPanel`, and register its component with `type: "readAloudVoice"`. Registering under one of the `ThReadAloudVoiceKeys` replaces the built-in component.
- **Highlight components:** add your key to `settings.highlight.main` or `subPanel`, and register its component with `type: "readAloudHighlight"`. A preset can set a value for it in `highlight.presets.keys`. Registering under one of the `ThReadAloudHighlightKeys` replaces the built-in component.
- **Prosody components:** add your key to `settings.prosody.main` or `subPanel`, and register its component with `type: "readAloudProsody"`. A preset can set a value for it in `prosody.presets.keys`. Registering under one of the `ThReadAloudProsodyKeys` replaces the built-in component.
- **Verbosity components:** add your key to `settings.verbosity.main` or `subPanel`, and register its component with `type: "readAloudVerbosity"`. Registering under one of the `ThReadAloudVerbosityKeys` replaces the built-in component.

```typescript
{
  id: "my-plugin",
  name: "My Plugin",
  components: {
    readAloudActions: {
      myReadAloudAction: {
        Trigger: MyReadAloudTrigger,
        Target: MyReadAloudContainer
      }
    },
    settings: {
      myReadAloudSetting: {
        Comp: MyReadAloudSetting
      }
    }
  }
}
```

Keys without a component are skipped.

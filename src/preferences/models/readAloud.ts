import { ThCollapsibilityVisibility } from "@/core/Components/Actions/hooks/useCollapsibility";
import { BreakpointsMap } from "@/core/Hooks/useBreakpoints";
import { ThActionsTokens, ThAudioActionsTokens, ThDockingTypes, ThSheetHeaderVariant, ThSheetTypes, TEXT_INPUT_SELECTORS } from "./actions";
import { ThSettingsTimerPref, ThSettingsTimerVariant } from "./audio";
import { ThAudioPublicationMetadataComponent, ThBreakpoints, ThPublicationMetadataOrder, ThNavigationAffordance, ThReadAloudProgressBarVariant, ThReadAloudStandaloneComponent } from "./ui";
import { ThThemeKeys, lightTheme, darkTheme } from "./theme";
import { ThSettingsKeys, ThSettingsRangePrefRequired, ThSettingsRangeVariant, ThSettingsRangePlaceholder } from "./settings";
import { CSSColor } from "./CSSValues";

import { BuiltinDecorationStyle, DecorationStyleType, ReadAloudAutoPause } from "@readium/navigator";

export enum ThReadAloudActionKeys {
  volume = "readAloud.volume",
  rate = "readAloud.rate",
  sleepTimer = "readAloud.sleepTimer",
  settings = "readAloud.settings",
  reattach = "readAloud.reattach",
  remotePlayback = "readAloud.remotePlayback",
  toc = "readAloud.toc"
}

export enum ThReadAloudKeys {
  voice = "voice",
  additionalVoices = "additionalVoices",
  rate = "rate",
  pitch = "pitch",
  volume = "volume",
  pauseDuration = "pauseDuration",
  autoPause = "autoPause",
  autoPlay = "autoPlay",
  previousStep = "previousStep",
  nextStep = "nextStep",
  step = "step",
  segmentation = "segmentation",
  verbosity = "verbosity",
  language = "language",
  languageOverride = "languageOverride",
  mediaOverlay = "mediaOverlay",
  classNames = "classNames",
  format = "format",
  notes = "notes",
  pageBreaks = "pageBreaks",
  abbreviations = "abbreviations",
  bibliography = "bibliography",
  glossary = "glossary",
  keepCentered = "keepCentered",
  utteranceStyle = "utteranceStyle",
  wordStyle = "wordStyle",
  sleepTimer = "sleepTimer",
  highlightGroup = "highlightGroup",
  highlightPresets = "highlightPresets",
  prosodyGroup = "prosodyGroup",
  prosodyPresets = "prosodyPresets",
  voiceGroup = "voiceGroup",
  verbosityGroup = "verbosityGroup"
}

export enum ThReadAloudHighlightKeys {
  highlightPresets = "highlightPresets",
  keepCentered = "keepCentered",
  utteranceStyle = "utteranceStyle",
  wordStyle = "wordStyle"
}

export enum ThReadAloudHighlightPresetKeys {
  authored = "authored",
  none = "none",
  sentenceAndWord = "sentenceAndWord",
  sentence = "sentence",
  word = "word",
  mask = "mask",
  custom = "custom"
}

export enum ThReadAloudHighlightThemeKeys {
  default = "default"
}

export enum ThReadAloudProsodyKeys {
  prosodyPresets = "prosodyPresets",
  rate = "rate",
  pauseDuration = "pauseDuration",
  autoPause = "autoPause"
}

export enum ThReadAloudProsodyPresetKeys {
  default = "default",
  slow = "slow",
  fast = "fast",
  autoPause = "autoPause",
  custom = "custom"
}

export enum ThReadAloudVoiceKeys {
  voice = "voice",
  additionalVoices = "additionalVoices",
  volume = "volume",
  pitch = "pitch",
  language = "language",
  languageOverride = "languageOverride"
}

export enum ThReadAloudVerbosityKeys {
  verbosity = "verbosity",
  notes = "notes",
  pageBreaks = "pageBreaks",
  abbreviations = "abbreviations",
  bibliography = "bibliography",
  glossary = "glossary"
}

export enum ThReadAloudSettingsContainerKeys {
  initial = "initial",
  highlight = "highlight",
  prosody = "prosody",
  voice = "voice",
  verbosity = "verbosity"
}

export enum ThMiniPlayerTypes {
  withMetadata = "withMetadata",
  controlsOnly = "controlsOnly"
}

export interface ThReadAloudActionTokens extends ThActionsTokens {
  miniPlayer: {
    defaultType: ThMiniPlayerTypes;
    breakpoints: BreakpointsMap<ThMiniPlayerTypes>;
    progression: boolean;
  };
}

// Only which styles apply: their colors come from the reading theme
// Contrast enforcement is always disabled when the style is resolved against the reading theme
export type ThReadAloudHighlightStyle = Omit<BuiltinDecorationStyle, "enforceContrast">;

// The word is drawn on top, so its colors depend on the kind of utterance style under it
export interface ThReadAloudHighlightWordColors {
  onPage: CSSColor;
  onFill: CSSColor;
  onLine: CSSColor;
  onText: CSSColor;
}

// Highlights are fills, underlines and outlines lines, text colors text
export interface ThReadAloudHighlightColors {
  utterance: {
    fill: CSSColor;
    line: CSSColor;
    text: CSSColor;
    mask: CSSColor;
  };
  word: {
    fill: ThReadAloudHighlightWordColors;
    line: ThReadAloudHighlightWordColors;
    text: ThReadAloudHighlightWordColors;
  };
}

export const defaultReadAloudAction: ThReadAloudActionTokens = {
  visibility: ThCollapsibilityVisibility.partially,
  shortcut: {
    label: "R",
    keyCombos: [{ keyCode: 82, shift: true, alt: true, suppressOnInteractiveElement: TEXT_INPUT_SELECTORS }]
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
};

export const defaultReadAloudVolumeAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.always,
  shortcut: null,
  sheet: {
    defaultSheet: ThSheetTypes.compactPopover,
    breakpoints: {}
  },
  docked: { dockable: ThDockingTypes.none }
};

export const defaultReadAloudRateAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.always,
  shortcut: null,
  sheet: {
    defaultSheet: ThSheetTypes.compactPopover,
    breakpoints: { [ThBreakpoints.compact]: ThSheetTypes.bottomSheet }
  },
  snapped: {
    minHeight: "content-height"
  },
  docked: { dockable: ThDockingTypes.none }
};

export const defaultReadAloudSleepTimerAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.partially,
  shortcut: null,
  sheet: {
    defaultSheet: ThSheetTypes.modal,
    breakpoints: {
      [ThBreakpoints.compact]: ThSheetTypes.bottomSheet
    }
  },
  snapped: {
    minHeight: "content-height"
  },
  docked: { dockable: ThDockingTypes.none }
};

export const defaultReadAloudTocAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.partially,
  shortcut: null,
  sheet: {
    defaultSheet: ThSheetTypes.modal,
    breakpoints: {
      [ThBreakpoints.compact]: ThSheetTypes.fullscreen,
      [ThBreakpoints.medium]: ThSheetTypes.fullscreen
    }
  },
  docked: {
    dockable: ThDockingTypes.both,
    dragIndicator: false,
    width: 360,
    minWidth: 320,
    maxWidth: 450
  }
};

// Standalone actions, with the audio player's tokens and shortcuts
export const defaultReadAloudStandaloneVolumeAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.always,
  shortcut: null,
  sheet: {
    defaultSheet: ThSheetTypes.compactPopover,
    breakpoints: {}
  },
  docked: { dockable: ThDockingTypes.none }
};

export const defaultReadAloudStandaloneRateAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.always,
  shortcut: {
    label: "R",
    keyCombos: [{ keyCode: 82, shift: true, alt: true, suppressOnInteractiveElement: TEXT_INPUT_SELECTORS }]
  },
  sheet: {
    defaultSheet: ThSheetTypes.compactPopover,
    breakpoints: { [ThBreakpoints.compact]: ThSheetTypes.bottomSheet }
  },
  snapped: {
    minHeight: "content-height"
  },
  docked: { dockable: ThDockingTypes.none }
};

export const defaultReadAloudStandaloneSleepTimerAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.partially,
  shortcut: {
    label: "S",
    keyCombos: [{ keyCode: 83, shift: true, alt: true, suppressOnInteractiveElement: TEXT_INPUT_SELECTORS }]
  },
  sheet: {
    defaultSheet: ThSheetTypes.modal,
    breakpoints: {
      [ThBreakpoints.compact]: ThSheetTypes.bottomSheet,
      [ThBreakpoints.medium]: ThSheetTypes.bottomSheet
    }
  },
  snapped: {
    minHeight: "content-height"
  },
  docked: { dockable: ThDockingTypes.none }
};

export const defaultReadAloudStandaloneTocAction: ThAudioActionsTokens = {
  visibility: ThCollapsibilityVisibility.partially,
  shortcut: {
    label: "T",
    keyCombos: [{ keyCode: 84, shift: true, alt: true, suppressOnInteractiveElement: TEXT_INPUT_SELECTORS }]
  },
  sheet: {
    defaultSheet: ThSheetTypes.modal,
    breakpoints: {
      [ThBreakpoints.compact]: ThSheetTypes.fullscreen,
      [ThBreakpoints.medium]: ThSheetTypes.fullscreen
    }
  },
  docked: {
    dockable: ThDockingTypes.both,
    dragIndicator: false,
    width: 360,
    minWidth: 320,
    maxWidth: 450
  }
};

// Popover rather than compact popover, its header holds the back button of the submenus
export const defaultReadAloudSettingsAction: ThActionsTokens = {
  visibility: ThCollapsibilityVisibility.partially,
  shortcut: null,
  sheet: {
    defaultSheet: ThSheetTypes.popover,
    breakpoints: {
      [ThBreakpoints.compact]: ThSheetTypes.bottomSheet
    }
  },
  snapped: {
    peekHeight: 50,
    minHeight: 30,
    maxHeight: 100
  },
  docked: { dockable: ThDockingTypes.none }
};

export const defaultReadAloudStandaloneSettingsAction: ThActionsTokens = {
  ...defaultReadAloudSettingsAction,
  shortcut: {
    label: "P",
    keyCombos: [{ keyCode: 80, shift: true, alt: true, suppressOnInteractiveElement: TEXT_INPUT_SELECTORS }]
  }
};

export const defaultReadAloudRemotePlaybackAction: ThActionsTokens = {
  visibility: ThCollapsibilityVisibility.always,
  shortcut: null
};

export const defaultReadAloudReattachAction: ThActionsTokens = {
  visibility: ThCollapsibilityVisibility.always,
  shortcut: null
};

export const defaultReadAloudRate: ThSettingsRangePrefRequired = {
  variant: ThSettingsRangeVariant.sliderWithPresets,
  range: [0.5, 4],
  step: 0.05,
  placeholder: ThSettingsRangePlaceholder.range,
  presets: [0.75, 1, 1.25, 1.5, 1.75, 2]
};

export const defaultReadAloudPitch: ThSettingsRangePrefRequired = {
  variant: ThSettingsRangeVariant.slider,
  range: [0, 2],
  step: 0.1,
  placeholder: ThSettingsRangePlaceholder.range
};

export const defaultReadAloudVolume: ThSettingsRangePrefRequired = {
  variant: ThSettingsRangeVariant.slider,
  range: [0, 1],
  step: 0.05,
  placeholder: ThSettingsRangePlaceholder.range
};

export const defaultReadAloudPauseDuration: ThSettingsRangePrefRequired = {
  variant: ThSettingsRangeVariant.numberField,
  range: [0, 5000],
  step: 100,
  placeholder: ThSettingsRangePlaceholder.range
};

export const defaultReadAloudSleepTimer: ThSettingsTimerPref = {
  variant: ThSettingsTimerVariant.durationField,
  maxHours: 23
};

export const defaultReadAloudVoiceMain = [
  ThReadAloudVoiceKeys.voice
];

export const defaultReadAloudVoiceSubpanel = [
  ThReadAloudVoiceKeys.languageOverride,
  ThReadAloudVoiceKeys.voice,
  ThReadAloudVoiceKeys.additionalVoices,
  ThReadAloudVoiceKeys.volume,
  ThReadAloudVoiceKeys.pitch,
  ThReadAloudVoiceKeys.language
];

export const defaultReadAloudVerbosityMain = [
  ThReadAloudVerbosityKeys.verbosity
];

export const defaultReadAloudVerbositySubpanel = [
  ThReadAloudVerbosityKeys.verbosity,
  ThReadAloudVerbosityKeys.abbreviations,
  ThReadAloudVerbosityKeys.notes,
  ThReadAloudVerbosityKeys.glossary,
  ThReadAloudVerbosityKeys.bibliography,
  ThReadAloudVerbosityKeys.pageBreaks
];

export const defaultReadAloudHighlightMain = [
  ThReadAloudHighlightKeys.highlightPresets
];

export const defaultReadAloudHighlightSubpanel = [
  ThReadAloudHighlightKeys.highlightPresets,
  ThReadAloudHighlightKeys.utteranceStyle,
  ThReadAloudHighlightKeys.wordStyle,
  ThReadAloudHighlightKeys.keepCentered
];

export const defaultReadAloudHighlightPresets = {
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
      [ThReadAloudHighlightKeys.utteranceStyle]: { type: DecorationStyleType.Highlight },
      [ThReadAloudHighlightKeys.wordStyle]: { type: DecorationStyleType.Highlight }
    },
    [ThReadAloudHighlightPresetKeys.sentence]: {
      [ThReadAloudHighlightKeys.utteranceStyle]: { type: DecorationStyleType.Highlight },
      [ThReadAloudHighlightKeys.wordStyle]: false as const
    },
    [ThReadAloudHighlightPresetKeys.word]: {
      [ThReadAloudHighlightKeys.utteranceStyle]: false as const,
      [ThReadAloudHighlightKeys.wordStyle]: { type: DecorationStyleType.Highlight }
    },
    [ThReadAloudHighlightPresetKeys.mask]: {
      [ThReadAloudHighlightKeys.utteranceStyle]: { type: DecorationStyleType.Mask },
      [ThReadAloudHighlightKeys.wordStyle]: { type: DecorationStyleType.Highlight }
    }
  }
};

// GENERATED by `pnpm highlight-themes --write`, do not edit by hand: edit scripts/highlight-themes.mjs instead
// Rules in docs/customization/HighlightThemes.md
const defaultReadAloudHighlightTheme: Record<ThThemeKeys, ThReadAloudHighlightColors> = {
  [ThThemeKeys.light]: {
    utterance: { fill: "#fff44f", line: "#eb66a0", text: "#ba517f", mask: "#ffffff99" },
    word: {
      fill: { onPage: "#ffa040", onFill: "#ffa040", onLine: "#fff44f", onText: "#fff44f" },
      line: { onPage: "#389fc2", onFill: "#3493b4", onLine: "#389fc2", onText: "#389fc2" },
      text: { onPage: "#2d7f9c", onFill: "#29748e", onLine: "#2d7f9c", onText: "#2d7f9c" }
    }
  },
  [ThThemeKeys.dark]: {
    utterance: { fill: "#474416", line: "#ff4f5e", text: "#ff6fae", mask: "#00000099" },
    word: {
      fill: { onPage: "#fff44f", onFill: "#ffa040", onLine: "#fff44f", onText: "#fff44f" },
      line: { onPage: "#fff44f", onFill: "#fff44f", onLine: "#fff44f", onText: "#fff44f" },
      text: { onPage: "#45c4f0", onFill: "#45c4f0", onLine: "#45c4f0", onText: "#45c4f0" }
    }
  },
  [ThThemeKeys.paper]: {
    utterance: { fill: "#fff44f", line: "#3597b9", text: "#b04d78", mask: "#faf4e899" },
    word: {
      fill: { onPage: "#ffa040", onFill: "#ffa040", onLine: "#3fd97a", onText: "#ffa040" },
      line: { onPage: "#e06299", onFill: "#db5f96", onLine: "#e06299", onText: "#3597b9" },
      text: { onPage: "#b04d78", onFill: "#ad4b76", onLine: "#b04d78", onText: "#2a7892" }
    }
  },
  [ThThemeKeys.sepia]: {
    utterance: { fill: "#ffef3a", line: "#3087a6", text: "#9c446a", mask: "#e9ddc899" },
    word: {
      fill: { onPage: "#ffa040", onFill: "#ffa040", onLine: "#3fd97a", onText: "#ffa040" },
      line: { onPage: "#c75788", onFill: "#d65d92", onLine: "#c75788", onText: "#3087a6" },
      text: { onPage: "#9c446a", onFill: "#a84973", onLine: "#9c446a", onText: "#256a82" }
    }
  },
  [ThThemeKeys.contrast1]: {
    utterance: { fill: "#474416", line: "#ff4f5e", text: "#ff6fae", mask: "#00000099" },
    word: {
      fill: { onPage: "#ffa040", onFill: "#ffa040", onLine: "#45c4f0", onText: "#ffa040" },
      line: { onPage: "#45c4f0", onFill: "#45c4f0", onLine: "#45c4f0", onText: "#45c4f0" },
      text: { onPage: "#45c4f0", onFill: "#45c4f0", onLine: "#45c4f0", onText: "#45c4f0" }
    }
  },
  [ThThemeKeys.contrast2]: {
    utterance: { fill: "#474416", line: "#ffa040", text: "#3fd97a", mask: "#18184299" },
    word: {
      fill: { onPage: "#fff44f", onFill: "#ffa040", onLine: "#fff44f", onText: "#fff44f" },
      line: { onPage: "#fff44f", onFill: "#fff44f", onLine: "#3fd97a", onText: "#fff44f" },
      text: { onPage: "#ffa040", onFill: "#ffa040", onLine: "#3fd97a", onText: "#ffa040" }
    }
  },
  [ThThemeKeys.contrast3]: {
    utterance: { fill: "#fff44f", line: "#3087a6", text: "#9c446a", mask: "#c5e7cd99" },
    word: {
      fill: { onPage: "#ffa040", onFill: "#ffa040", onLine: "#45c4f0", onText: "#ffa040" },
      line: { onPage: "#c75788", onFill: "#db5f96", onLine: "#c75788", onText: "#3087a6" },
      text: { onPage: "#9c446a", onFill: "#ad4b76", onLine: "#9c446a", onText: "#256a82" }
    }
  }
};

export const defaultReadAloudHighlightThemes = {
  default: ThReadAloudHighlightThemeKeys.default,
  keys: {
    [ThReadAloudHighlightThemeKeys.default]: defaultReadAloudHighlightTheme
  }
};

export const defaultReadAloudProsodyMain = [
  ThReadAloudProsodyKeys.prosodyPresets
];

export const defaultReadAloudProsodySubpanel = [
  ThReadAloudProsodyKeys.prosodyPresets,
  ThReadAloudProsodyKeys.rate,
  ThReadAloudProsodyKeys.pauseDuration,
  ThReadAloudProsodyKeys.autoPause
];

export const defaultReadAloudProsodyPresets = {
  order: [
    ThReadAloudProsodyPresetKeys.default,
    ThReadAloudProsodyPresetKeys.slow,
    ThReadAloudProsodyPresetKeys.fast,
    ThReadAloudProsodyPresetKeys.autoPause,
    ThReadAloudProsodyPresetKeys.custom
  ],
  keys: {
    [ThReadAloudProsodyPresetKeys.slow]: {
      [ThReadAloudProsodyKeys.rate]: 0.75,
      [ThReadAloudProsodyKeys.pauseDuration]: 800
    },
    [ThReadAloudProsodyPresetKeys.fast]: {
      [ThReadAloudProsodyKeys.rate]: 1.15,
      [ThReadAloudProsodyKeys.pauseDuration]: 300
    },
    // Pauses after each sentence outside fixed layout
    [ThReadAloudProsodyPresetKeys.autoPause]: {
      [ThReadAloudProsodyKeys.autoPause]: ReadAloudAutoPause.spread
    }
  }
};

export const defaultReadAloudPreferences = {
  generateFromMarkup: true,
  readFromPointer: true,
  detachable: true,
  startInViewport: true,
  keepAwake: true,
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
  },
  standalone: {
    // Fixed layouts read images, so image-only comics can be listened to
    verbosity: {
      reflow: "none",
      fxl: "few"
    },
    // Only abbreviations make sense without an announcement of what is read
    interruptions: {
      noteref: "never",
      pagebreak: "never",
      abbreviation: "after",
      glossref: "never",
      biblioref: "never"
    },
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
    },
    settings: {
      order: [
        ThSettingsKeys.theme,
        ThReadAloudKeys.voiceGroup,
        ThReadAloudKeys.previousStep,
        ThReadAloudKeys.nextStep,
        ThReadAloudKeys.autoPlay
      ]
    },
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
        },
        progressBar: {
          variant: ThReadAloudProgressBarVariant.segmented
        }
      },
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
  },
  publicationMetadata: {
    order: [
      ThAudioPublicationMetadataComponent.titleWithSubtitle
    ] as ThPublicationMetadataOrder
  },
  affordances: {
    previous: ThNavigationAffordance.toc,
    next: ThNavigationAffordance.toc
  },
  settings: {
    order: [
      ThReadAloudKeys.voiceGroup,
      ThReadAloudKeys.prosodyGroup,
      ThReadAloudKeys.highlightGroup,
      ThReadAloudKeys.verbosityGroup
    ],
    keys: {
      [ThReadAloudKeys.rate]: defaultReadAloudRate,
      [ThReadAloudKeys.pitch]: defaultReadAloudPitch,
      [ThReadAloudKeys.volume]: defaultReadAloudVolume,
      [ThReadAloudKeys.pauseDuration]: defaultReadAloudPauseDuration,
      [ThReadAloudKeys.sleepTimer]: defaultReadAloudSleepTimer
    },
    voice: {
      header: ThSheetHeaderVariant.previous,
      main: defaultReadAloudVoiceMain,
      subPanel: defaultReadAloudVoiceSubpanel
    },
    highlight: {
      header: ThSheetHeaderVariant.previous,
      main: defaultReadAloudHighlightMain,
      subPanel: defaultReadAloudHighlightSubpanel,
      presets: defaultReadAloudHighlightPresets,
      themes: defaultReadAloudHighlightThemes
    },
    prosody: {
      header: ThSheetHeaderVariant.previous,
      main: defaultReadAloudProsodyMain,
      subPanel: defaultReadAloudProsodySubpanel,
      presets: defaultReadAloudProsodyPresets
    },
    verbosity: {
      header: ThSheetHeaderVariant.previous,
      main: defaultReadAloudVerbosityMain,
      subPanel: defaultReadAloudVerbositySubpanel
    }
  }
};

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { HydratePayload, hydrateState } from "./helpers/hydrateState";

import { ReadAloudDecorationStyle, ReadAloudSettings } from "@readium/navigator";
import { ThReadAloudHighlightKeys, ThReadAloudHighlightPresetKeys, ThReadAloudProsodyKeys, ThReadAloudProsodyPresetKeys } from "@/preferences/models";

export type HighlightStateKey = ThReadAloudHighlightKeys.utteranceStyle | ThReadAloudHighlightKeys.wordStyle;

// A style without tint takes the reading theme's color
export interface HighlightStateObject {
  preset: ThReadAloudHighlightPresetKeys;
  custom: Partial<Record<HighlightStateKey, ReadAloudDecorationStyle>>;
  baseline: Partial<Record<HighlightStateKey, ReadAloudDecorationStyle>>;
}

export interface SetHighlightStylePayload {
  type: string;
  payload: {
    value: ReadAloudDecorationStyle;
    effective: ReadAloudDecorationStyle | null;
    preset?: ThReadAloudHighlightPresetKeys;
    baseline?: Partial<Record<HighlightStateKey, ReadAloudDecorationStyle>>;
  }
}

export interface SetHighlightPresetPayload {
  type: string;
  payload: {
    preset: ThReadAloudHighlightPresetKeys;
    values: Partial<Record<HighlightStateKey, ReadAloudDecorationStyle>>;
    effective: Partial<Record<HighlightStateKey, ReadAloudDecorationStyle | null>>;
  }
}

const initialHighlightState: HighlightStateObject = {
  preset: ThReadAloudHighlightPresetKeys.sentenceAndWord,
  custom: {},
  baseline: {}
};

const handleHighlightStyle = (state: ReadAloudSettingsReducerState, action: SetHighlightStylePayload, key: HighlightStateKey) => {
  const { value, effective, preset, baseline } = action.payload;

  state[key] = effective;

  if (!preset) return;

  // Persisted before highlight existed
  if (!state.highlight) {
    state.highlight = { ...initialHighlightState };
  }

  if (state.highlight.preset !== ThReadAloudHighlightPresetKeys.custom) {
    state.highlight.preset = ThReadAloudHighlightPresetKeys.custom;
    // The baseline is only stored when a preset is applied, so it is passed along
    state.highlight.custom = { ...(baseline ?? state.highlight.baseline) };
  }

  state.highlight.custom[key] = value;
};

export type ProsodyStateKey = ThReadAloudProsodyKeys.rate | ThReadAloudProsodyKeys.pauseDuration | ThReadAloudProsodyKeys.autoPause;

export type ProsodyValues = {
  [ThReadAloudProsodyKeys.rate]?: number | null;
  [ThReadAloudProsodyKeys.pauseDuration]?: number | null;
  [ThReadAloudProsodyKeys.autoPause]?: ReadAloudSettings["autoPause"] | null;
};

// A null value falls back to the navigator's default
export interface ProsodyStateObject {
  preset: ThReadAloudProsodyPresetKeys;
  custom: ProsodyValues;
  baseline: ProsodyValues;
}

export interface SetProsodyPresetPayload {
  type: string;
  payload: {
    preset: ThReadAloudProsodyPresetKeys;
    values: ProsodyValues;
    effective: ProsodyValues;
  }
}

const initialProsodyState: ProsodyStateObject = {
  preset: ThReadAloudProsodyPresetKeys.default,
  custom: {},
  baseline: {}
};

const handleProsodyValue = <K extends ProsodyStateKey>(state: ReadAloudSettingsReducerState, key: K, value: ReadAloudSettingsReducerState[K]) => {
  state[key] = value;

  // Persisted before prosody existed
  if (!state.prosody) {
    state.prosody = { ...initialProsodyState };
  }

  if (state.prosody.preset !== ThReadAloudProsodyPresetKeys.custom) {
    state.prosody.preset = ThReadAloudProsodyPresetKeys.custom;
    state.prosody.custom = { ...state.prosody.baseline };
  }

  state.prosody.custom[key] = value;
};

export type ReadAloudVerbosityKey = "reflow" | "fxl" | "divina";

export type ReadAloudVerbosityStateObject = Partial<Record<ReadAloudVerbosityKey, ReadAloudSettings["verbosity"]>>;

export interface ReadAloudVerbosityChangePayload {
  type: string;
  payload: {
    key: ReadAloudVerbosityKey;
    value?: ReadAloudSettings["verbosity"] | null;
  }
}

// Voice ids by publication language, the navigator picking its own for a language without one
export type ReadAloudVoiceStateObject = Record<string, string>;

export interface ReadAloudVoiceChangePayload {
  type: string;
  payload: {
    language: string;
    voice: string;
  }
}

export interface ReadAloudSettingsReducerState {
  voice: ReadAloudVoiceStateObject;
  format: ReadAloudSettings["format"] | null;
  interruptions: ReadAloudSettings["interruptions"] | null;
  keepCentered: boolean | null;
  verbosity: ReadAloudVerbosityStateObject;
  language: ReadAloudSettings["language"] | null;
  languageOverride: string | null;
  mediaOverlay: boolean | null;
  // Whether the authored highlight preset was picked, kept apart from the presets of the other publications
  classNames: boolean | null;
  enableMediaSession: boolean | null;
  segmentation: ReadAloudSettings["segmentation"] | null;
  pauseDuration: number | null;
  autoPause: ReadAloudSettings["autoPause"] | null;
  // Standalone's only, as the audio player's: the players in a reader pause with autoPause
  standaloneAutoPlay: boolean;
  previousStep: ReadAloudSettings["previousStep"] | null;
  nextStep: ReadAloudSettings["nextStep"] | null;
  rate: number | null;
  pitch: number | null;
  volume: number | null;
  utteranceStyle: ReadAloudSettings["utteranceStyle"] | null;
  wordStyle: ReadAloudSettings["wordStyle"] | null;
  highlight: HighlightStateObject;
  prosody: ProsodyStateObject;
}

const initialState: ReadAloudSettingsReducerState = {
  voice: {},
  format: null,
  interruptions: null,
  keepCentered: null,
  verbosity: {},
  language: null,
  languageOverride: null,
  mediaOverlay: null,
  classNames: null,
  enableMediaSession: null,
  segmentation: null,
  pauseDuration: null,
  autoPause: null,
  standaloneAutoPlay: true,
  previousStep: null,
  nextStep: null,
  rate: null,
  pitch: null,
  volume: null,
  utteranceStyle: null,
  wordStyle: null,
  highlight: initialHighlightState,
  prosody: initialProsodyState
};

export const readAloudSettingsSlice = createSlice({
  name: "readAloudSettings",
  initialState,
  reducers: {
    setReadAloudVoice: (state, action: ReadAloudVoiceChangePayload) => {
      // Persisted before voices were stored per language
      if (!state.voice || typeof state.voice !== "object") {
        state.voice = {};
      }
      state.voice[action.payload.language] = action.payload.voice;
    },
    setReadAloudFormat: (state, action) => {
      state.format = action.payload
    },
    setReadAloudInterruptions: (state, action) => {
      state.interruptions = action.payload
    },
    setReadAloudKeepCentered: (state, action) => {
      state.keepCentered = action.payload
    },
    setReadAloudStandaloneAutoPlay: (state, action: PayloadAction<boolean>) => {
      state.standaloneAutoPlay = action.payload
    },
    setReadAloudPreviousStep: (state, action) => {
      state.previousStep = action.payload
    },
    setReadAloudNextStep: (state, action) => {
      state.nextStep = action.payload
    },
    setReadAloudVerbosity: (state, action: ReadAloudVerbosityChangePayload) => {
      // Persisted before verbosity was stored per format
      if (!state.verbosity || typeof state.verbosity !== "object") {
        state.verbosity = {};
      }
      state.verbosity[action.payload.key] = action.payload.value ?? undefined;
    },
    setReadAloudLanguage: (state, action) => {
      state.language = action.payload
    },
    setReadAloudLanguageOverride: (state, action) => {
      state.languageOverride = action.payload
    },
    setReadAloudMediaOverlay: (state, action) => {
      state.mediaOverlay = action.payload
    },
    setReadAloudClassNames: (state, action) => {
      state.classNames = action.payload
    },
    setReadAloudEnableMediaSession: (state, action) => {
      state.enableMediaSession = action.payload
    },
    setReadAloudSegmentation: (state, action) => {
      state.segmentation = action.payload
    },
    setReadAloudPauseDuration: (state, action) => {
      handleProsodyValue(state, ThReadAloudProsodyKeys.pauseDuration, action.payload);
    },
    setReadAloudAutoPause: (state, action) => {
      handleProsodyValue(state, ThReadAloudProsodyKeys.autoPause, action.payload);
    },
    setReadAloudRate: (state, action) => {
      handleProsodyValue(state, ThReadAloudProsodyKeys.rate, action.payload);
    },
    setReadAloudPitch: (state, action) => {
      state.pitch = action.payload
    },
    setReadAloudVolume: (state, action) => {
      state.volume = action.payload
    },
    setReadAloudUtteranceStyle: (state, action: SetHighlightStylePayload) => {
      handleHighlightStyle(state, action, ThReadAloudHighlightKeys.utteranceStyle);
    },
    setReadAloudWordStyle: (state, action: SetHighlightStylePayload) => {
      handleHighlightStyle(state, action, ThReadAloudHighlightKeys.wordStyle);
    },
    setReadAloudHighlightPreset: (state, action: SetHighlightPresetPayload) => {
      const { preset, values, effective } = action.payload;

      if (!state.highlight) {
        state.highlight = { ...initialHighlightState };
      }

      state.highlight.preset = preset;

      if (preset !== ThReadAloudHighlightPresetKeys.custom) {
        state.highlight.baseline = values;
      }

      state.utteranceStyle = effective[ThReadAloudHighlightKeys.utteranceStyle] ?? null;
      state.wordStyle = effective[ThReadAloudHighlightKeys.wordStyle] ?? null;
    },
    setReadAloudProsodyPreset: (state, action: SetProsodyPresetPayload) => {
      const { preset, values, effective } = action.payload;

      if (!state.prosody) {
        state.prosody = { ...initialProsodyState };
      }

      state.prosody.preset = preset;

      if (preset !== ThReadAloudProsodyPresetKeys.custom) {
        state.prosody.baseline = values;
      }

      state.rate = effective[ThReadAloudProsodyKeys.rate] ?? null;
      state.pauseDuration = effective[ThReadAloudProsodyKeys.pauseDuration] ?? null;
      state.autoPause = effective[ThReadAloudProsodyKeys.autoPause] ?? null;
    },
    setReadAloudProsodyEffective: (state, action: { payload: ProsodyValues }) => {
      if (action.payload[ThReadAloudProsodyKeys.rate] !== undefined) {
        state.rate = action.payload[ThReadAloudProsodyKeys.rate];
      }
      if (action.payload[ThReadAloudProsodyKeys.pauseDuration] !== undefined) {
        state.pauseDuration = action.payload[ThReadAloudProsodyKeys.pauseDuration];
      }
      if (action.payload[ThReadAloudProsodyKeys.autoPause] !== undefined) {
        state.autoPause = action.payload[ThReadAloudProsodyKeys.autoPause];
      }
    },
    setReadAloudHighlightEffective: (state, action: { payload: Partial<Record<HighlightStateKey, ReadAloudDecorationStyle | null>> }) => {
      if (action.payload[ThReadAloudHighlightKeys.utteranceStyle] !== undefined) {
        state.utteranceStyle = action.payload[ThReadAloudHighlightKeys.utteranceStyle];
      }
      if (action.payload[ThReadAloudHighlightKeys.wordStyle] !== undefined) {
        state.wordStyle = action.payload[ThReadAloudHighlightKeys.wordStyle];
      }
    },
    hydrateReadAloudSettings: (state, action: PayloadAction<HydratePayload<ReadAloudSettingsReducerState>>) => {
      const hydrated = hydrateState(state, initialState, action.payload);
      const verbosity = action.payload.values.verbosity;
      if (!verbosity) return hydrated;
      // Only the publication's format is stored, the others keep their value
      const current = typeof state.verbosity === "object" ? state.verbosity : {};
      return { ...hydrated, verbosity: { ...current, ...verbosity } };
    }
  }
});

export const {
  setReadAloudVoice,
  setReadAloudFormat,
  setReadAloudInterruptions,
  setReadAloudKeepCentered,
  setReadAloudVerbosity,
  setReadAloudLanguage,
  setReadAloudLanguageOverride,
  setReadAloudMediaOverlay,
  setReadAloudClassNames,
  setReadAloudEnableMediaSession,
  setReadAloudSegmentation,
  setReadAloudPauseDuration,
  setReadAloudAutoPause,
  setReadAloudStandaloneAutoPlay,
  setReadAloudPreviousStep,
  setReadAloudNextStep,
  setReadAloudRate,
  setReadAloudPitch,
  setReadAloudVolume,
  setReadAloudUtteranceStyle,
  setReadAloudWordStyle,
  setReadAloudHighlightPreset,
  setReadAloudHighlightEffective,
  setReadAloudProsodyPreset,
  setReadAloudProsodyEffective,
  hydrateReadAloudSettings
} = readAloudSettingsSlice.actions;

export default readAloudSettingsSlice.reducer;

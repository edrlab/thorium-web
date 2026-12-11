import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ReadAloudSettings, ReadAloudState } from "@readium/navigator";
import { ThReadAloudSettingsContainerKeys } from "@/preferences/models";

export interface ReadAloudSleepTimerState {
  remainingSeconds: number | null;
  duration: number | null;
}

export interface ReadAloudMetadata {
  title: string;
  subtitle?: string;
  authors?: string[];
  coverUrl?: string;
  language?: string;
}

export interface ReadAloudVoiceControls {
  boundary: boolean;
  speed: boolean;
  pitch: boolean;
}

export type ReadAloudLayout = "mini" | "expanded";

export interface ReadAloudPlayerReducerState {
  isActive: boolean;
  layout: ReadAloudLayout;
  metadata: ReadAloudMetadata | null;
  status: ReadAloudState;
  isWaiting: boolean;
  isNavigationLocked: boolean;
  isDetached: boolean;
  voiceControls: ReadAloudVoiceControls;
  // The navigator's voice for each language, picked when none is stored
  navigatorVoice: ReadAloudSettings["voice"];
  anyVoiceHasBoundaries: boolean | null;
  sleepTimer: ReadAloudSleepTimerState;
  settingsContainer: ThReadAloudSettingsContainerKeys;
}

const initialState: ReadAloudPlayerReducerState = {
  isActive: false,
  layout: "mini",
  metadata: null,
  status: "idle",
  isWaiting: false,
  isNavigationLocked: false,
  isDetached: false,
  voiceControls: { boundary: true, speed: true, pitch: true },
  navigatorVoice: null,
  anyVoiceHasBoundaries: null,
  sleepTimer: { remainingSeconds: null, duration: null },
  settingsContainer: ThReadAloudSettingsContainerKeys.initial
};

export const readAloudPlayerSlice = createSlice({
  name: "readAloudPlayer",
  initialState,
  reducers: {
    setReadAloudActive: (state, action: PayloadAction<boolean>) => {
      state.isActive = action.payload;
    },
    setReadAloudLayout: (state, action: PayloadAction<ReadAloudLayout>) => {
      state.layout = action.payload;
    },
    setReadAloudStatus: (state, action: PayloadAction<ReadAloudState>) => {
      state.status = action.payload;
    },
    setReadAloudWaiting: (state, action: PayloadAction<boolean>) => {
      state.isWaiting = action.payload;
    },
    setReadAloudNavigationLocked: (state, action: PayloadAction<boolean>) => {
      state.isNavigationLocked = action.payload;
    },
    setReadAloudDetached: (state, action: PayloadAction<boolean>) => {
      state.isDetached = action.payload;
    },
    setReadAloudVoiceControls: (state, action: PayloadAction<ReadAloudVoiceControls>) => {
      state.voiceControls = action.payload;
    },
    setReadAloudNavigatorVoice: (state, action: PayloadAction<ReadAloudSettings["voice"]>) => {
      state.navigatorVoice = action.payload;
    },
    setReadAloudAnyVoiceHasBoundaries: (state, action: PayloadAction<boolean | null>) => {
      state.anyVoiceHasBoundaries = action.payload;
    },
    setReadAloudSleepTimer: (state, action: PayloadAction<Partial<ReadAloudSleepTimerState>>) => {
      state.sleepTimer = { ...state.sleepTimer, ...action.payload };
    },
    setReadAloudMetadata: (state, action: PayloadAction<ReadAloudMetadata | null>) => {
      state.metadata = action.payload;
    },
    setReadAloudSettingsContainer: (state, action: PayloadAction<ThReadAloudSettingsContainerKeys>) => {
      state.settingsContainer = action.payload;
    },
    resetReadAloudPlayer: (state) => ({ ...initialState, isActive: state.isActive, layout: state.layout, metadata: state.metadata }),
    hydrateReadAloudPlayer: (state, action: PayloadAction<Partial<Pick<ReadAloudPlayerReducerState, "isActive" | "layout">>>) => ({
      ...state,
      isActive: action.payload.isActive ?? initialState.isActive,
      layout: action.payload.layout ?? initialState.layout
    })
  }
});

export const {
  setReadAloudActive,
  setReadAloudLayout,
  setReadAloudStatus,
  setReadAloudWaiting,
  setReadAloudNavigationLocked,
  setReadAloudDetached,
  setReadAloudVoiceControls,
  setReadAloudNavigatorVoice,
  setReadAloudAnyVoiceHasBoundaries,
  setReadAloudSleepTimer,
  setReadAloudMetadata,
  setReadAloudSettingsContainer,
  resetReadAloudPlayer,
  hydrateReadAloudPlayer
} = readAloudPlayerSlice.actions;

export default readAloudPlayerSlice.reducer;

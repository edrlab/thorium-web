import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ReadAloudSettings, ReadAloudState } from "@readium/navigator";
import { ThReadAlongSettingsContainerKeys } from "@/preferences/models";

export interface ReadAlongSleepTimerState {
  remainingSeconds: number | null;
}

export interface ReadAlongMetadata {
  title: string;
  subtitle?: string;
  authors?: string[];
  coverUrl?: string;
  language?: string;
}

export interface ReadAlongVoiceControls {
  boundary: boolean;
  speed: boolean;
  pitch: boolean;
}

export type ReadAlongLayout = "mini" | "expanded";

export interface ReadAlongPlayerReducerState {
  isActive: boolean;
  layout: ReadAlongLayout;
  metadata: ReadAlongMetadata | null;
  status: ReadAloudState;
  isWaiting: boolean;
  isNavigationLocked: boolean;
  isDetached: boolean;
  voiceControls: ReadAlongVoiceControls;
  // The navigator's voice for each language, picked when none is stored
  navigatorVoice: ReadAloudSettings["voice"];
  anyVoiceHasBoundaries: boolean | null;
  sleepTimer: ReadAlongSleepTimerState;
  settingsContainer: ThReadAlongSettingsContainerKeys;
}

const initialState: ReadAlongPlayerReducerState = {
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
  sleepTimer: { remainingSeconds: null },
  settingsContainer: ThReadAlongSettingsContainerKeys.initial
};

export const readAlongPlayerSlice = createSlice({
  name: "readAlongPlayer",
  initialState,
  reducers: {
    setReadAlongActive: (state, action: PayloadAction<boolean>) => {
      state.isActive = action.payload;
    },
    setReadAlongLayout: (state, action: PayloadAction<ReadAlongLayout>) => {
      state.layout = action.payload;
    },
    setReadAlongStatus: (state, action: PayloadAction<ReadAloudState>) => {
      state.status = action.payload;
    },
    setReadAlongWaiting: (state, action: PayloadAction<boolean>) => {
      state.isWaiting = action.payload;
    },
    setReadAlongNavigationLocked: (state, action: PayloadAction<boolean>) => {
      state.isNavigationLocked = action.payload;
    },
    setReadAlongDetached: (state, action: PayloadAction<boolean>) => {
      state.isDetached = action.payload;
    },
    setReadAlongVoiceControls: (state, action: PayloadAction<ReadAlongVoiceControls>) => {
      state.voiceControls = action.payload;
    },
    setReadAlongNavigatorVoice: (state, action: PayloadAction<ReadAloudSettings["voice"]>) => {
      state.navigatorVoice = action.payload;
    },
    setReadAlongAnyVoiceHasBoundaries: (state, action: PayloadAction<boolean | null>) => {
      state.anyVoiceHasBoundaries = action.payload;
    },
    setReadAlongSleepTimer: (state, action: PayloadAction<Partial<ReadAlongSleepTimerState>>) => {
      state.sleepTimer = { ...state.sleepTimer, ...action.payload };
    },
    setReadAlongMetadata: (state, action: PayloadAction<ReadAlongMetadata | null>) => {
      state.metadata = action.payload;
    },
    setReadAlongSettingsContainer: (state, action: PayloadAction<ThReadAlongSettingsContainerKeys>) => {
      state.settingsContainer = action.payload;
    },
    resetReadAlongPlayer: (state) => ({ ...initialState, isActive: state.isActive, layout: state.layout, metadata: state.metadata }),
    hydrateReadAlongPlayer: (state, action: PayloadAction<Partial<Pick<ReadAlongPlayerReducerState, "isActive" | "layout">>>) => ({
      ...state,
      isActive: action.payload.isActive ?? initialState.isActive,
      layout: action.payload.layout ?? initialState.layout
    })
  }
});

export const {
  setReadAlongActive,
  setReadAlongLayout,
  setReadAlongStatus,
  setReadAlongWaiting,
  setReadAlongNavigationLocked,
  setReadAlongDetached,
  setReadAlongVoiceControls,
  setReadAlongNavigatorVoice,
  setReadAlongAnyVoiceHasBoundaries,
  setReadAlongSleepTimer,
  setReadAlongMetadata,
  setReadAlongSettingsContainer,
  resetReadAlongPlayer,
  hydrateReadAlongPlayer
} = readAlongPlayerSlice.actions;

export default readAlongPlayerSlice.reducer;

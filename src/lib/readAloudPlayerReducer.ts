import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ReadAloudSettings, ReadAloudState } from "@readium/navigator";
import { ThReadAloudSettingsContainerKeys } from "@/preferences/models";
import { TimelineItemRef } from "./publicationReducer";
import { RemotePlaybackState } from "./playerReducer";

export interface ReadAloudSleepTimerState {
  remainingSeconds: number | null;
  duration: number | null;
  onTrackEnd: boolean;
  onFragmentEnd: boolean;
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

export interface ReadAloudAdjacentItems {
  previous: TimelineItemRef | null;
  next: TimelineItemRef | null;
}

// Of the text being read, which the reader may have moved away from
export interface ReadAloudNavigationState {
  chapter: string | null;
  tocEntryHref: string | null;
  adjacentTimelineItems: ReadAloudAdjacentItems;
  adjacentReadingOrderItems: ReadAloudAdjacentItems;
}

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
  navigation: ReadAloudNavigationState;
  // With media overlays, the remote playback of their audio
  remotePlaybackState: RemotePlaybackState | null;
}

export const emptyNavigation: ReadAloudNavigationState = {
  chapter: null,
  tocEntryHref: null,
  adjacentTimelineItems: { previous: null, next: null },
  adjacentReadingOrderItems: { previous: null, next: null }
};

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
  sleepTimer: { remainingSeconds: null, duration: null, onTrackEnd: false, onFragmentEnd: false },
  settingsContainer: ThReadAloudSettingsContainerKeys.initial,
  navigation: emptyNavigation,
  remotePlaybackState: null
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
    setReadAloudNavigation: (state, action: PayloadAction<ReadAloudNavigationState>) => {
      state.navigation = action.payload;
    },
    setReadAloudRemotePlaybackState: (state, action: PayloadAction<RemotePlaybackState | null>) => {
      state.remotePlaybackState = action.payload;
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
  setReadAloudNavigation,
  setReadAloudRemotePlaybackState,
  resetReadAloudPlayer,
  hydrateReadAloudPlayer
} = readAloudPlayerSlice.actions;

export default readAloudPlayerSlice.reducer;

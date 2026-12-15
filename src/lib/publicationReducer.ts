import { createSlice } from "@reduxjs/toolkit";

import { SerializedLocator } from "@/helpers/serializePositions";
import { ThemeTokens } from "@/preferences/hooks/useTheming";
import { ScriptMode } from "@readium/navigator";
import { Progress } from "@/core/Hooks/usePublicationProgress";
import { TocItem, TocEntryRef, toEntryRef } from "@/helpers/buildTocTree";

export interface TimelineItemRef {
  title?: string;
  href: string;
}

export interface PublicationReducerState {
  fontLanguage: string;
  isFXL: boolean;
  /** The manifest itself declares layout: scrolled (e.g. webtoon divina) */
  isManifestScrolled: boolean;
  isRTL: boolean;
  scriptMode: ScriptMode;
  hasDisplayTransformability: boolean;
  hasMediaOverlays: boolean;
  /** The media overlays declare an `activeClass` */
  hasMediaOverlayActiveClass: boolean;
  positionsList: SerializedLocator[],
  atPublicationStart: boolean;
  atPublicationEnd: boolean;
  progress?: Progress;
  toc: {
    tree?: TocItem[];
    currentEntry?: TocEntryRef | null;
  };
  adjacentTimelineItems: {
    previous: TimelineItemRef | null;
    next: TimelineItemRef | null;
  };
  coverTheme?: ThemeTokens;
}

const initialState: PublicationReducerState = {
  fontLanguage: "default",
  isFXL: false,
  isManifestScrolled: false,
  isRTL: false,
  scriptMode: "ltr",
  hasDisplayTransformability: false,
  hasMediaOverlays: false,
  hasMediaOverlayActiveClass: false,
  positionsList: [],
  atPublicationStart: false,
  atPublicationEnd: false,
  progress: undefined,
  toc: { tree: undefined, currentEntry: undefined },
  adjacentTimelineItems: { previous: null, next: null },
  coverTheme: undefined,
}

export const publicationSlice = createSlice({
  name: "publication",
  initialState,
  reducers: {
    setFontLanguage: (state: PublicationReducerState, action) => {
      state.fontLanguage = action.payload
    },
    setFXL: (state: PublicationReducerState, action) => {
      state.isFXL = action.payload
    },
    setManifestScrolled: (state: PublicationReducerState, action) => {
      state.isManifestScrolled = action.payload
    },
    setRTL: (state: PublicationReducerState, action) => {
      state.isRTL = action.payload
    },
    setScriptMode: (state: PublicationReducerState, action) => {
      state.scriptMode = action.payload
    },
    setHasDisplayTransformability: (state: PublicationReducerState, action) => {
      state.hasDisplayTransformability = action.payload
    },
    setHasMediaOverlays: (state: PublicationReducerState, action) => {
      state.hasMediaOverlays = action.payload
    },
    setHasMediaOverlayActiveClass: (state: PublicationReducerState, action) => {
      state.hasMediaOverlayActiveClass = action.payload
    },
    setPositionsList: (state: PublicationReducerState, action) => {
      state.positionsList = action.payload
    },
    setPublicationStart: (state: PublicationReducerState, action) => {
      state.atPublicationStart = action.payload
    },
    setPublicationEnd: (state: PublicationReducerState, action) => {
      state.atPublicationEnd = action.payload
    },
    setProgress: (state: PublicationReducerState, action: { payload: Progress }) => {
      state.progress = action.payload;
    },
    setTocTree: (state: PublicationReducerState, action: { payload: TocItem[] | undefined }) => {
      state.toc.tree = action.payload;
    },
    setAdjacentTimelineItems: (state: PublicationReducerState, action: { payload: { previous: TimelineItemRef | null; next: TimelineItemRef | null } }) => {
      state.adjacentTimelineItems = action.payload;
    },
    setCoverTheme: (state: PublicationReducerState, action: { payload: ThemeTokens | undefined }) => {
      state.coverTheme = action.payload;
    },
    setTocEntry: (state: PublicationReducerState, action: { payload: TocItem | null }) => {
      state.toc.currentEntry = action.payload ? toEntryRef(action.payload) : null;
    },
    resetPublication: () => initialState
  }
});

// Action creators are generated for each case reducer function
export const {
  setFontLanguage,
  setFXL,
  setManifestScrolled,
  setRTL,
  setScriptMode,
  setHasDisplayTransformability,
  setHasMediaOverlays,
  setHasMediaOverlayActiveClass,
  setPositionsList,
  setPublicationStart,
  setPublicationEnd,
  setProgress,
  setTocTree,
  setTocEntry,
  setAdjacentTimelineItems,
  setCoverTheme,
  resetPublication,
} = publicationSlice.actions;

export default publicationSlice.reducer;

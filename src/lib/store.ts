import { ThDockingKeys } from "@/preferences/models";

import { configureStore, Reducer } from "@reduxjs/toolkit";

import readerReducer, { ReaderReducerState } from "@/lib/readerReducer";
import settingsReducer, { SettingsReducerState } from "@/lib/settingsReducer";
import themeReducer, { ThemeReducerState } from "@/lib/themeReducer";
import actionsReducer, { ActionsReducerState, ActionStateObject } from "@/lib/actionsReducer";
import publicationReducer, { PublicationReducerState } from "./publicationReducer";
import preferencesReducer, { PreferencesReducerState } from "./preferencesReducer";
import globalPreferencesReducer, { GlobalPreferencesReducerState } from "./globalPreferencesReducer";
import readAloudPreferencesReducer, { ReadAloudPreferencesReducerState } from "./readAloudPreferencesReducer";
import webPubSettingsReducer, { WebPubSettingsReducerState } from "./webPubSettingsReducer";
import divinaSettingsReducer, { DivinaSettingsReducerState } from "./divinaSettingsReducer";
import audioSettingsReducer, { AudioSettingsState } from "./audioSettingsReducer";
import playerReducer, { PlayerReducerState } from "./playerReducer";
import readAloudPlayerReducer, { ReadAloudPlayerReducerState } from "./readAloudPlayerReducer";
import readAloudSettingsReducer, { ReadAloudSettingsReducerState } from "./readAloudSettingsReducer";

import { defaultSettingsStorageStrategies, ThSettingsStorageStrategies } from "./settingsStorageStrategies";
import { withoutLocalSettings } from "./helpers/settingsStorage";

import debounce from "debounce";

interface ExternalReducerConfig {
  reducer: any;
  persist?: boolean;
}

// Define the shape of the root state
export type RootState = {
  reader: ReaderReducerState;
  settings: SettingsReducerState;
  theming: ThemeReducerState;
  actions: ActionsReducerState;
  publication: PublicationReducerState;
  preferences: PreferencesReducerState;
  globalPreferences: GlobalPreferencesReducerState;
  readAloudPreferences: ReadAloudPreferencesReducerState;
  webPubSettings: WebPubSettingsReducerState;
  divinaSettings: DivinaSettingsReducerState;
  audioSettings: AudioSettingsState;
  player: PlayerReducerState;
  readAloudPlayer: ReadAloudPlayerReducerState;
  readAloudSettings: ReadAloudSettingsReducerState;
  [key: string]: any; // For external reducers
};

const DEFAULT_STORAGE_KEY = "thorium-web-state";

// Migrate font family state
const migrateFontFamily = (stateSlice: SettingsReducerState | WebPubSettingsReducerState) => {
  if (stateSlice?.fontFamily && typeof stateSlice.fontFamily === "string") {
    return {
      ...stateSlice,
      fontFamily: {
        default: stateSlice.fontFamily
      }
    };
  }
  return stateSlice;
};


const updateActionsState = (state: ActionsReducerState) => {
  // Check if keys are already profile-keyed
  if (state.keys && typeof state.keys === "object" && ("epub" in state.keys || "webPub" in state.keys || "audio" in state.keys || "divina" in state.keys)) {
    // Keys are already profile-keyed, update each profile
    const updatedKeys: any = {};
    for (const profile in state.keys) {
      updatedKeys[profile] = Object.fromEntries(
        Object.entries(state.keys[profile]).map(([key, value]: [string, ActionStateObject | undefined]) => [
          key,
          {
            ...value,
            // Transient/undocked actions should never re-open on load.
            // Docked actions keep whatever isOpen the user last left them
            // with — useDocking only fills the gap when isOpen was never
            // set (see docked.reopenOnLoad), and separately guards against
            // a remembered "open" leaking into a breakpoint where docking
            // isn't even available
            isOpen: (value?.docking === ThDockingKeys.transient || value?.docking == null)
              ? false
              : value?.isOpen,
          },
        ])
      );
    }
    return {
      ...state,
      keys: updatedKeys,
      overflow: {}
    };
  } else {
    // Keys are still flat, update them
    const updatedKeys = Object.fromEntries(
      Object.entries(state.keys).map(([key, value]: [string, ActionStateObject | undefined]) => [
        key,
        {
          ...value,
          isOpen: (value?.docking === ThDockingKeys.transient || value?.docking == null)
            ? false
            : value?.isOpen,
        },
      ])
    );
    return {
      ...state,
      keys: updatedKeys,
      overflow: {}
    };
  }
};

const migrateDockStateToProfileKeyed = (state: ActionsReducerState): ActionsReducerState => {
  // Check if dock state is in old format (not profile-keyed)
  if (state.dock && typeof state.dock === "object" && !("epub" in state.dock || "webPub" in state.dock || "audio" in state.dock || "divina" in state.dock)) {
    // Old format: dock has direct start/end keys
    const oldDock = state.dock as any;
    if (oldDock[ThDockingKeys.start] || oldDock[ThDockingKeys.end]) {
      // Migrate to new profile-keyed format, only for epub profile
      const newDock: any = {};
      newDock["epub"] = {
        [ThDockingKeys.start]: oldDock[ThDockingKeys.start] || { actionKey: null, active: false },
        [ThDockingKeys.end]: oldDock[ThDockingKeys.end] || { actionKey: null, active: false }
      };
      return {
        ...state,
        dock: newDock
      };
    }
  }

  if (!state.dock) {
    return state;
  }

  const emptyProfileDock = () => ({
    [ThDockingKeys.start]: { actionKey: null, active: false },
    [ThDockingKeys.end]: { actionKey: null, active: false }
  });

  // Ensure all profile docks exist even if some are missing
  const migratedDock: any = {
    epub: state.dock.epub || emptyProfileDock(),
    webPub: state.dock.webPub || emptyProfileDock(),
    audio: state.dock.audio || emptyProfileDock(),
    divina: state.dock.divina || emptyProfileDock()
  };

  return {
    ...state,
    dock: migratedDock
  };
};

const migrateKeysStateToProfileKeyed = (state: ActionsReducerState): ActionsReducerState => {
  // If keys is not profile-keyed, migrate to profile-keyed format
  // Old format: keys is a flat object like { [key]: ActionStateObject }
  // New format: keys is profile-keyed like { epub: { [key]: ActionStateObject }, webPub: { ... }, audio: { ... } }
  if (!state.keys) {
    return state;
  }
  
  // Check if keys is already profile-keyed by looking for known profile keys
  const isProfileKeyed = "epub" in state.keys || "webPub" in state.keys || "audio" in state.keys || "divina" in state.keys;

  if (!isProfileKeyed) {
    // Old flat format - migrate to epub profile
    const oldKeys = state.keys as any;
    const newKeys: any = {
      epub: { ...oldKeys },
      webPub: {},
      audio: {},
      divina: {}
    };
    return {
      ...state,
      keys: newKeys
    };
  }

  // Ensure all profile keys exist even if some are missing
  const migratedKeys: any = {
    epub: state.keys.epub || {},
    webPub: state.keys.webPub || {},
    audio: state.keys.audio || {},
    divina: state.keys.divina || {}
  };
  
  return {
    ...state,
    keys: migratedKeys
  };
};

const loadState = (storageKey: string = DEFAULT_STORAGE_KEY) => {
  try {
    const resolvedKey = storageKey || DEFAULT_STORAGE_KEY;
    const serializedState = localStorage.getItem(resolvedKey);
    if (serializedState === null) {
      return {
        actions: undefined,
        settings: undefined,
        theming: undefined,
        preferences: undefined,
        globalPreferences: undefined,
        readAloudPreferences: undefined,
        webPubSettings: undefined,
        audioSettings: undefined,
        readAloudSettings: undefined
      };
    }
    
    // Parse the state
    let state = JSON.parse(serializedState);
    
    // Apply migrations
    if (state && state.actions) {
      state.actions = migrateDockStateToProfileKeyed(state.actions);
      state.actions = migrateKeysStateToProfileKeyed(state.actions);
      state.actions = updateActionsState(state.actions);
    }
    if (state) {
      if (state.settings) {
        state.settings = migrateFontFamily(state.settings);
      }
      if (state.webPubSettings) {
        state.webPubSettings = migrateFontFamily(state.webPubSettings);
      }
      if (state.actions) {
        state.actions = updateActionsState(state.actions);
        // Migrate dock state to profile-keyed format if needed
        // Old dock state only applied to epub profile
        state.actions = migrateDockStateToProfileKeyed(state.actions);
      }
    }
    
    return state;
  } catch (_err) {
    return {
      actions: undefined,
      settings: undefined,
      theming: undefined,
      preferences: undefined,
      globalPreferences: undefined,
      readAloudPreferences: undefined,
      webPubSettings: undefined
    };
  }
};

const saveState = (state: any, storageKey?: string, externalReducers: Record<string, ExternalReducerConfig> = {}, settingsStorageStrategies: ThSettingsStorageStrategies = defaultSettingsStorageStrategies) => {
  try {
    const resolvedKey = storageKey || DEFAULT_STORAGE_KEY;
    
    // Only persist the state of reducers that are marked for persistence
    const stateToPersist: any = {};
    
    // Internal reducers to persist
    if (state.actions) stateToPersist.actions = state.actions;
    if (state.settings) stateToPersist.settings = state.settings;
    if (state.theming) stateToPersist.theming = state.theming;
    if (state.preferences) stateToPersist.preferences = state.preferences;
    if (state.globalPreferences) stateToPersist.globalPreferences = state.globalPreferences;
    if (state.readAloudPreferences) stateToPersist.readAloudPreferences = state.readAloudPreferences;
    if (state.webPubSettings) stateToPersist.webPubSettings = state.webPubSettings;
    if (state.divinaSettings) stateToPersist.divinaSettings = state.divinaSettings;
    if (state.audioSettings) stateToPersist.audioSettings = state.audioSettings;
    if (state.readAloudSettings) stateToPersist.readAloudSettings = state.readAloudSettings;
    
    // External reducers to persist
    Object.entries(externalReducers).forEach(([key, config]) => {
      if (config.persist && state[key] !== undefined) {
        stateToPersist[key] = state[key];
      }
    });
    
    const serializedState = JSON.stringify(withoutLocalSettings(stateToPersist, settingsStorageStrategies));
    localStorage.setItem(resolvedKey, serializedState);
  } catch (err) {
    console.error(err);
  }
};

export const makeStore = (
  storageKey?: string,
  externalReducers: Record<string, ExternalReducerConfig> = {},
  settingsStorageStrategies: ThSettingsStorageStrategies = defaultSettingsStorageStrategies
) => {
  // Combine internal and external reducers
  const combinedReducers = {
    reader: readerReducer,
    settings: settingsReducer,
    theming: themeReducer,
    actions: actionsReducer,
    publication: publicationReducer,
    preferences: preferencesReducer,
    globalPreferences: globalPreferencesReducer,
    readAloudPreferences: readAloudPreferencesReducer,
    webPubSettings: webPubSettingsReducer,
    divinaSettings: divinaSettingsReducer,
    audioSettings: audioSettingsReducer,
    player: playerReducer,
    readAloudPlayer: readAloudPlayerReducer,
    readAloudSettings: readAloudSettingsReducer,
    ...Object.entries(externalReducers).reduce((acc, [key, config]) => ({
      ...acc,
      [key]: config.reducer
    }), {})
  };

  // Get persisted state for internal reducers
  const persistedState = withoutLocalSettings(loadState(storageKey), settingsStorageStrategies);

  // Local settings aren't persisted globally, so they start from the slice's initial state
  const withInitialState = (reducer: Reducer, persisted: any) => persisted
    ? { ...reducer(undefined, { type: "" }), ...persisted }
    : undefined;
  
  // Create preloaded state with persisted values
  const preloadedState: any = {
    actions: persistedState.actions,
    settings: withInitialState(settingsReducer, persistedState.settings),
    theming: persistedState.theming && {
      ...persistedState.theming,
      theme: { ...themeReducer(undefined, { type: "" }).theme, ...persistedState.theming.theme }
    },
    preferences: persistedState.preferences,
    globalPreferences: persistedState.globalPreferences,
    // Persisted with the reader preferences before they had a slice of their own
    readAloudPreferences: persistedState.readAloudPreferences ?? persistedState.preferences?.readAloud,
    webPubSettings: withInitialState(webPubSettingsReducer, persistedState.webPubSettings),
    divinaSettings: withInitialState(divinaSettingsReducer, persistedState.divinaSettings),
    audioSettings: withInitialState(audioSettingsReducer, persistedState.audioSettings),
    readAloudSettings: withInitialState(readAloudSettingsReducer, persistedState.readAloudSettings),
    // Include persisted state for external reducers that have it
    ...Object.entries(externalReducers).reduce((acc, [key, config]) => {
      if (config.persist && persistedState[key] !== undefined) {
        return { ...acc, [key]: persistedState[key] };
      }
      return acc;
    }, {})
  };

  const store = configureStore({
    reducer: combinedReducers as unknown as Reducer<RootState>,
    preloadedState,
  });

  const saveStateDebounced = debounce(() => {
    saveState(store.getState(), storageKey, externalReducers, settingsStorageStrategies);
  }, 250);

  store.subscribe(saveStateDebounced);

  // Read by the readers to store each publication's settings
  return Object.assign(store, { settingsStorageStrategies });
}

// Infer the type of makeStore
export type AppStore = ReturnType<typeof makeStore>;
// Infer the `RootState` and `AppDispatch` types from the store itself
// Export the RootState type for external use
export type AppState = RootState;
export type AppDispatch = AppStore["dispatch"];
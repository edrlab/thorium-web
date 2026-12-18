import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { CustomizableKeys } from "@/preferences/preferences";
import { ThReadAloudPref } from "@/preferences/readAloudPreferences";

import { mapReadAloudPreferencesToState } from "./helpers/mapPreferences";

export interface ReadAloudPreferencesReducerState {
  generateFromMarkup?: boolean;
  readFromPointer?: boolean;
  detachable?: boolean;
  startInViewport?: boolean;
  keepAwake?: boolean;
}

export interface ReadAloudChangePayload {
  type: string;
  payload: {
    key: keyof ReadAloudPreferencesReducerState;
    value: boolean;
  }
}

const initialState: ReadAloudPreferencesReducerState = {};

export const readAloudPreferencesSlice = createSlice({
  name: "readAloudPreferences",
  initialState,
  reducers: {
    setReadAloud: (state, action: ReadAloudChangePayload) => {
      const { key, value } = action.payload;
      state[key] = value;
    },
    updateFromPreferences(state, action: PayloadAction<ThReadAloudPref<CustomizableKeys>>) {
      const prefs = action.payload;
      return mapReadAloudPreferencesToState(prefs);
    }
  },
});

export const { setReadAloud } = readAloudPreferencesSlice.actions;

export default readAloudPreferencesSlice.reducer;

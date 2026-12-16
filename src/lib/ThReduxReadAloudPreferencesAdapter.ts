import { Store } from "@reduxjs/toolkit";

import { CustomizableKeys } from "../preferences/preferences";
import { ThReadAloudPref } from "../preferences/readAloudPreferences";

import { ThReadAloudPreferencesAdapter } from "../preferences/adapters/ThReadAloudPreferencesAdapter";

import { AppState } from "@/lib/store";
import { readAloudPreferencesSlice } from "@/lib/readAloudPreferencesReducer";
import { mapStateToReadAloudPreferences } from "@/lib/helpers/mapPreferences";

export class ThReduxReadAloudPreferencesAdapter<T extends CustomizableKeys = CustomizableKeys> implements ThReadAloudPreferencesAdapter<T> {
  private store: Store<AppState>;
  private listeners: Set<(prefs: ThReadAloudPref<T>) => void> = new Set();
  private currentPreferences: ThReadAloudPref<T>;

  constructor(store: Store<AppState>, initialPreferences: ThReadAloudPref<T>) {
    this.store = store;
    this.currentPreferences = initialPreferences;

    this.store.subscribe(() => {
      const state = this.store.getState();
      const prefs = this.mapStateToPreferences(state);
      if (JSON.stringify(prefs) !== JSON.stringify(this.currentPreferences)) {
        this.currentPreferences = prefs;
        this.notifyListeners(prefs);
      }
    });
  }

  public getPreferences(): ThReadAloudPref<T> {
    return { ...this.currentPreferences };
  }

  public setPreferences(prefs: ThReadAloudPref<T>): void {
    this.currentPreferences = prefs;
    this.store.dispatch(readAloudPreferencesSlice.actions.updateFromPreferences(prefs as any));
    this.notifyListeners(prefs);
  }

  public subscribe(listener: (prefs: ThReadAloudPref<T>) => void): void {
    this.listeners.add(listener);
    listener(this.getPreferences());
  }

  public unsubscribe(listener: (prefs: ThReadAloudPref<T>) => void): void {
    this.listeners.delete(listener);
  }

  private mapStateToPreferences(state: AppState): ThReadAloudPref<T> {
    if (!state.readAloudPreferences) return this.currentPreferences;

    const updatedPrefs = mapStateToReadAloudPreferences<T>(state.readAloudPreferences, { ...this.currentPreferences });
    return updatedPrefs;
  }

  private notifyListeners(prefs: ThReadAloudPref<T>): void {
    const prefsCopy = JSON.parse(JSON.stringify(prefs));
    this.listeners.forEach(callback => callback(prefsCopy));
  }
}

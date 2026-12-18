import { CustomizableKeys } from "../preferences";
import { ThReadAloudPref } from "../readAloudPreferences";

export interface ThReadAloudPreferencesAdapter<T extends CustomizableKeys = CustomizableKeys> {
  getPreferences(): ThReadAloudPref<T>;
  setPreferences(prefs: ThReadAloudPref<T>): void;
  subscribe(callback: (prefs: ThReadAloudPref<T>) => void): void;
  unsubscribe(callback: (prefs: ThReadAloudPref<T>) => void): void;
}

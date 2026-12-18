import { CustomizableKeys } from "../preferences";
import { ThReadAloudPref } from "../readAloudPreferences";
import { ThReadAloudPreferencesAdapter } from "./ThReadAloudPreferencesAdapter";

export class ThReadAloudMemoryPreferencesAdapter<T extends CustomizableKeys = CustomizableKeys> implements ThReadAloudPreferencesAdapter<T> {
  private currentPreferences: ThReadAloudPref<T>;
  private listeners: Set<(prefs: ThReadAloudPref<T>) => void> = new Set();

  constructor(initialPreferences: ThReadAloudPref<T>) {
    this.currentPreferences = { ...initialPreferences };
  }

  public getPreferences(): ThReadAloudPref<T> {
    return { ...this.currentPreferences };
  }

  public setPreferences(prefs: ThReadAloudPref<T>): void {
    this.currentPreferences = { ...prefs };
    this.notifyListeners(this.currentPreferences);
  }

  public subscribe(listener: (prefs: ThReadAloudPref<T>) => void): void {
    this.listeners.add(listener);
  }

  public unsubscribe(listener: (prefs: ThReadAloudPref<T>) => void): void {
    this.listeners.delete(listener);
  }

  private notifyListeners(prefs: ThReadAloudPref<T>): void {
    this.listeners.forEach(listener => listener({ ...prefs }));
  }
}

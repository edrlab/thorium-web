---
name: add-setting
description: Use when adding a user setting to a Thorium Web reader or player (EPUB, WebPub, Divina, audio or read aloud): key, preferences, Redux, navigator wiring, settings component, storage strategy and docs.
---

# Adding a setting

Copy the closest existing setting of the same kind (a range like `letterSpacing`, a switch like `ligatures`, a radio group like `textAlign`). Run `grep -rln "<existingKey>" src docs` to list every file it touches; your setting needs the same entries.

## Wiring for a reader setting (EPUB / WebPub)

Taking `paragraphIndent` as the reference:

1. **Key and default config:** `src/preferences/models/settings.ts` (`ThSettingsKeys`, plus a sub-enum like `ThSpacingSettingsKeys` when grouped, and the `default…` config).
2. **Type:** `src/preferences/preferences.ts` (required).
3. **Defaults:** `src/preferences/defaultPreferences.ts`: `settings.keys` and every display order that should show it.
4. **Component:** `src/components/Settings/…/Stateful<Name>.tsx`, a copy of its sibling. It reads its config from `preferences.settings.keys`, submits via `useNavigator().visual`, and renders the matching `Stateful*` primitive (`StatefulSlider`, `StatefulNumberField`, `StatefulSwitch`, `StatefulRadioGroup`…).
5. **Registration:** `src/components/Plugins/helpers/createDefaultPlugin.ts` settings map.
6. **Navigator key mapping:** `src/components/Settings/helpers/settingsKeyMapping.ts`.
7. **Redux:** `src/lib/settingsReducer.ts` and/or `webPubSettingsReducer.ts`: state, initial value, action.
8. **Navigator preferences:** `src/components/<Epub|WebPub>/Hooks/usePreferencesConfig.ts`, gated on `useSettingsComponentStatus` like its siblings.
9. **Caches:** `src/core/Hooks/<Epub|WebPub>/use…SettingsCache.ts` and `src/components/<Epub|WebPub>/Hooks/use…StatelessCache.ts`.
10. **Storage:** `src/lib/helpers/settingsStorage.ts` mapping and a strategy in `src/lib/settingsStorageStrategies.ts`.
11. **Filtering:** `src/preferences/hooks/useFilteredPreferenceKeys.ts` if it belongs to a filtered group.

Audio, read aloud and Divina settings follow the same steps with their own enums (`ThAudioKeys`, `ThReadAloudKeys`), reducers and components. Copy an existing setting of that profile.

## Storage strategy

Choose per profile in `defaultSettingsStorageStrategies` (same mapping as Thorium Mobile):

- `global`: shared by all publications (voice, volume, theme in reflow). A key left out is global.
- `glocal`: per publication, seeded from the last value used anywhere (most typography and layout).
- `local`: per publication only, never carried over. For values that correct one publication, like `languageOverride`.

Per-publication values are keyed by the `publicationKey` reader prop and stored in IndexedDB. Persisted keys are a contract: renaming one needs a migration.

## Docs

- `docs/customization/Settings.md` (or the profile's equivalent): key, config shape, defaults, display order.
- `docs/packages/<Package>/API/Settings.md` and `Components.md` for the new component.
- `docs/packages/Core/API/Store.md` for new state.
- `docs/migrations/<version>.md`: the new required key in `settings.keys`.

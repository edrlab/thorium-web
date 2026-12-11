---
name: new-reader-profile
description: Use when adding or reviewing a reader or player profile in Thorium Web (like Divina was added next to reflow, fxl, webPub, audio and read aloud), or a large feature that each profile must support.
---

# Adding or reviewing a profile

The first pass is a consistency check against existing profiles, before any local logic. For each concern below, note how every existing profile handles it and match it.

## Checklist

- **Preferences:** profile-specific keys, a required `<profile>Order` for settings and actions, defaults in `defaultPreferences.ts` or `defaultAudioPreferences.ts`. No optional types or `??` fallbacks.
- **Store slots:** for every per-profile slot (e.g. `state.theming.theme`), check how each existing profile maps to it. Sharing another profile's slot is a decision to flag, not a default.
- **Reducer:** its own settings reducer in `src/lib/` (like `divinaSettingsReducer.ts`), registered in `store.ts`.
- **Storage strategies:** an entry in `ThSettingsStorageStrategies` and `defaultSettingsStorageStrategies`.
- **Reader component:** `src/components/<Profile>/StatefulReader.tsx` following the existing ones: navigator setup, `usePreferencesConfig`, settings cache, stateless cache, position storage, plugin registration and cleanup on unmount.
- **Settings and actions:** registered through the plugin maps in `createDefaultPlugin.ts`, gated by `useSettingsComponentStatus`.
- **Shared hooks:** used as is. Profile-specific logic stays in the profile's own components, not in shared hooks.
- **Unsupported features:** guarded explicitly (e.g. read aloud on Divina).
- **Package entry:** an `exports` entry and styles in `package.json`, a `<profile>-core.ts` and `index.ts`.
- **Docs:** `docs/packages/<Profile>/`, customization pages, Styling API classes, migration guide for new required keys.

Use `git log -S "<existing profile key>"` (e.g. `webPubOrder`) to see how the last profile was introduced. Its commits are the template.

Report every deviation from the existing profiles as a finding, even if the new code works.

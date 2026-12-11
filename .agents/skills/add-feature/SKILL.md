---
name: add-feature
description: Use when implementing a new user-facing feature in Thorium Web (a reader capability, action, panel or player control). Covers finding the precedent, splitting core and Stateful components, preferences for customization, profiles, localization and docs.
---

# Adding a feature

Work in small steps and stop for review after each critical one (preferences shape, core component, wiring, docs).

## 1. Find the precedent

- Look for the closest existing feature. Reader features (EPUB, WebPub) are the oldest and the reference for audio, read aloud and Divina.
- Use `git log -S "<key or component>"` to see how it was introduced and which files it touched. That file list is your checklist.
- Mirror it file for file. Report a conflict only after verifying it in the precedent's code.

## 2. Decide which profiles get it

- List the profiles (`reflow`, `fxl`, `webPub`, `divina`, `audio`, `readAloud`) and how each one handles the equivalent today.
- A piece shared by audio and read aloud goes in `Playback/`, with required class props.
- A profile that doesn't support the feature keeps its guard (e.g. Divina has no read aloud).

## 3. Preferences

Anything an integrator might want to change is a preference with a default, not a hardcoded value.

- Key: the enum in `src/preferences/models/` (`settings.ts`, `actions.ts`, `audio.ts`, `readAloud.ts`…).
- Type: `src/preferences/preferences.ts` (or `audioPreferences.ts`, `globalPreferences.ts`). New keys and orders are required, like existing ones.
- Default: `src/preferences/defaultPreferences.ts` (or `defaultAudioPreferences.ts`), with its default config next to the enum in `models/`.
- Display orders: add the key to every order that should show it by default.
- For a setting, follow the `add-setting` skill.
- For an action: register its component in `src/components/Plugins/helpers/createDefaultPlugin.ts`, add its key config (visibility, shortcut) to the defaults, and add state to `src/lib/actionsReducer.ts` only if it needs any.

## 4. Components

Follow the `new-component` skill: a `Th*` core component when the UI is reusable, a `Stateful*` one that resolves preferences and state and passes values down.

## 5. State

- Reader state goes in the matching reducer in `src/lib/` and is read with `useAppSelector`.
- Inside navigator listeners, add the value to the reader's stateless cache instead of reading the store.
- Per-publication values follow the storage strategies in `src/lib/settingsStorageStrategies.ts`.

## 6. Strings

- New strings: `public/locales/en/thorium-web.json` under `_pendingThoriumLocales`, keyed by their future thorium-locales path, used through `useI18n`.
- Compact or derived forms reuse existing strings.
- Accessible names whose word order translators must control are real strings, not concatenations.

## 7. Docs

- Customization: `docs/customization/` (`Settings.md`, `Customization.md`, `ReadAloud.md`, `audio/`…): keys, defaults, options, an example.
- Package API: `docs/packages/<Package>/API/` for new components, hooks and props.
- Classnames: `docs/packages/Styling/API.md`.
- Migration: `docs/migrations/<version>.md` only if integrators must act (e.g. a new required key in their preferences).

## Before presenting

- Run `pnpm lint` and `pnpm exec tsc --noEmit`.
- Check the feature in the demo app across the profiles that have it, plus one that doesn't.
- If it adds or changes exports, check it from the bundled package in Readium Playground (see "Testing the package" in `AGENTS.md`).
- Check neighbouring cases: RTL and other languages, keyboard only, missing or malformed publication data, async loading.
- Run the `consistency-reviewer` agent on the diff.

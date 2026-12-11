# Thorium Web

A Next.js demo app and the `@edrlab/thorium-web` npm package (see `exports` in `package.json`) built on the Readium TS toolkit. Integrators compose readers from the package, so every change is an API change: types, preferences, classnames and docs are all part of it.

Use the Node version in `.nvmrc` and pnpm (`packageManager` in `package.json`).

## Testing the package

The demo app in `src/app` imports source through `@/` paths, so it can't tell whether the package exports what integrators need. [Readium Playground](https://github.com/readium/playground) can: it depends on the released `@edrlab/thorium-web` package and imports only from `@edrlab/thorium-web/*`, like any integrator.

Use it to check that the bundled package (`pnpm bundle`) works as integrators get it:

- New components, hooks, helpers and types are exported from the right entry in `package.json` `exports`.
- Styles, locales and fonts ship in `dist/`.
- Customization works through public APIs (preferences, plugins, classnames) without reaching into internals.

## Architecture

### Core vs Stateful components

- `src/core/Components` (`Th*`) are standalone building blocks. They never read Redux, app contexts or preferences, and must work without Thorium's CSS: behavior (fit, collapse, hiding, focus) relies on JS and inline styles, and state is exposed for styling.
- `src/components` (`Stateful*`) resolve preferences and store state, then pass values down to `Th*` components.
- Container behavior (sizing, focus, positioning) belongs in the core component a Stateful one renders. Read it, and what React Aria already provides, before adding anything to the Stateful layer.

### React Aria

Interactive primitives come from `react-aria-components`. Don't reimplement focus management, keyboard navigation, overlays or ARIA roles. Check what React Aria already sets or exposes (e.g. `--visual-viewport-height` on overlays) before writing your own value.

### Profiles

Profiles are `reflow`, `fxl`, `webPub`, `divina`, `audio` and `readAloud`.

- Components shared by audio and read aloud go in `Playback/` (`src/components/Playback`, `src/core/Components/Playback`). They own no CSS module: class props are required and each profile passes its own classes.
- A profile never imports another profile's component, hook or CSS. Move the piece to a shared folder instead.
- Shared hooks (`src/hooks`, `src/core/Hooks`, shared component hooks) run under both `ThPreferencesProvider` and `ThAudioPreferencesProvider`. They must not call reader-only hooks (`usePreferences`, `useSettingsComponentStatus`, `useFilteredPreferenceKeys`…), and must not expose profile-specific structure to their callers. Before changing one, trace every consumer and the provider tree it renders in.
- Inside navigator listeners, read live state through the reader's stateless cache (`useEpubStatelessCache`, `useWebPubStatelessCache`), never `store.getState()`.

### Preferences

Anything user-visible is customizable. A new feature ships with its preference keys, defaults, types and docs, not hardcoded values.

New keys and orders are added as required types, matching existing readers. No optional types or `??` fallbacks for compatibility.

## Consistency

Find the most established equivalent (EPUB settings and actions predate audio and read aloud) and copy its structure file for file: same hooks, registration and variant handling. No generic abstraction over it. Drift from an established pattern is a defect.

## Code style

- Arrow functions only: `const foo = () => {}`, never `function foo()`.
- No `import type`. Type and model imports go right after the React imports.
- No early returns before hook calls.
- Complete dependency arrays in `useCallback`, `useMemo` and `useEffect`: the React Compiler relies on them.
- Comments only for a non-obvious why, stated briefly.

## CSS

- CSS modules target their own classes only: no `[role=…]`, ARIA attribute or structural (`> *`) selectors.
- On React Aria components, states are styled with React Aria's data attributes on those classes (`[data-hovered]`, `[data-pressed]`, `[data-focus-visible]`, `[data-selected]`, `[data-disabled]`, `[data-expanded]`, `[data-orientation]`…), not `:hover`/`:focus` or `aria-*` attributes. React Aria normalizes them across pointer, touch and keyboard. Pseudo-classes are only for elements React Aria doesn't render.
- Every new class is listed in `docs/packages/Styling/API.md` (`.thorium_web_<module>_<class>`). Integrators style through that list.

## Localization

- `public/locales/*/thorium-shared.json` is synced from thorium-locales by `pnpm update-locales`. Never edit it.
- New strings meant for thorium-locales go in `public/locales/en/thorium-web.json` under `_pendingThoriumLocales`, using their future key path.
- Compact or derived forms reuse existing typed strings (`xOfY`, `percentage`…) instead of adding keys.
- Language-keyed lookups and merges go exact tag first, then base (`fr-CA` before `fr`). A base tag never overrides or removes a specific one.

## Fixes

- Fix the cause where the value enters, once, and reuse existing helpers. No local patches downstream.
- Scope fixes to the component, profile or browser with the problem. A browser-specific bug gets a fix gated to that browser and leaves the others' paths untouched.
- Before removing a guard or workaround, check why it exists (`git log -S`).

## Docs

Docs ship in the same change as the API they describe:

- `docs/customization/`: preferences and customization for integrators
- `docs/packages/`: package APIs, `Styling/API.md` for classnames
- `docs/migrations/<version>.md`: only changes integrators must act on (breaking changes, new required keys or props). No bug fixes.

Write about the API as a whole. A rule that holds for every option is stated once, not added as a note on the one that came up.

## Task guides

`.claude/skills` is a symlink to `.agents/skills` so Claude Code finds the skills. On Windows, enable Developer Mode and run `git config --global core.symlinks true` before cloning, or the link checks out as a plain text file.

Step-by-step checklists, to follow when the task matches:

- `.agents/skills/add-feature/SKILL.md`: a new user-facing feature
- `.agents/skills/add-setting/SKILL.md`: a new reader or player setting
- `.agents/skills/new-component/SKILL.md`: a new or restructured UI component
- `.agents/skills/new-reader-profile/SKILL.md`: a new profile, or a feature every profile must support

Review checklists, to run on a diff before presenting it:

- `.claude/agents/consistency-reviewer.md`: drift from established patterns
- `.claude/agents/a11y-reviewer.md`: accessibility
- `.claude/agents/docs-sync.md`: docs the change requires
- `.claude/agents/repro-verifier.md`: reproduce a reported bug or review finding in the demo app before fixing it

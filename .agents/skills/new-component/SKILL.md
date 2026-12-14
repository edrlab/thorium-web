---
name: new-component
description: Use when creating or restructuring a Thorium Web UI component. Decides core (Th*) vs Stateful*, React Aria usage, classnames, shared Playback pieces and toolbar collapsibility.
---

# Creating a component

## Core or Stateful?

- **Core (`src/core/Components`, `Th*`)**: reusable UI with no Redux, no app context, no preferences, and no reliance on Thorium's CSS. Consumers often use it without our stylesheets: behavior must come from JS and inline styles, and state is exposed through props, data attributes or render props for styling. Props in, callbacks out.
- **Stateful (`src/components`, `Stateful*`)**: reads preferences (`usePreferences`, `useAudioPreferences`), store state (`useAppSelector`) and i18n, then renders `Th*` components with resolved values and classes.
- Most features need both. Sizing, focus and positioning go in the core one; the Stateful one only resolves values.
- Before adding behavior to a Stateful component, read the `Th*` component it renders. The behavior may belong there or already exist (`focusOptions`, `useFirstFocusable` in `src/core/Components/Containers`).

A new variant is a new component, not a boolean prop on an existing one.

## React Aria

- Build on `react-aria-components` (Button, ToggleButton, Toolbar, Menu, Popover, Modal, Slider, NumberField, RadioGroup, Switch, Disclosure…).
- Check what the primitive already handles (focus, keyboard, ARIA, overlay CSS variables) before adding code.
- Accessible names come from localized strings. A wrapper must not override a child's accessible name by accident (e.g. a Button's `aria-label` hiding the metadata inside it).
- Test with keyboard only and a screen reader name check.

## Classnames

- A CSS module next to the Stateful component (`assets/styles/…`) styles its own classes only. No role, ARIA attribute or structural selectors.
- On React Aria components, states use React Aria's data attributes on those classes (`.button[data-hovered]`, `[data-focus-visible]`, `[data-selected]`, `[data-disabled]`…), not `:hover`, `:focus` or `aria-*`. Pseudo-classes are only for elements React Aria doesn't render.
- Add every new class to `docs/packages/Styling/API.md`.
- When another module's rule conflicts, add your own class rather than out-specifying theirs.

## Shared audio and read aloud pieces

- Core pieces go in `src/core/Components/Playback`, Stateful ones in `src/components/Playback`.
- No CSS module and no class of their own. Class props are required; each profile passes its own audio or readAloud classes, never a shared default.
- Flag it as soon as one profile would import another's component, hook or CSS.

## Toolbars and collapsibility

For components in an actions bar (see `docs/customization/Collapsibility.md`):

- Measure with `ResizeObserver` on the container, not `IntersectionObserver`.
- The overflow menu trigger lives inside the same `Toolbar` as the buttons, or keyboard navigation breaks.
- Visibility: `always` stays in the bar, `overflow` stays in the menu, `partially` moves with available space.
- A measurement clone uses the same `className` as the real bar and only overrides position and visibility inline.

## Exports and docs

- Export from the folder's `index.ts`, and from the package entry in `package.json` `exports` if it's public. Check the import from the bundled package in Readium Playground (see "Testing the package" in `AGENTS.md`).
- Document it in `docs/packages/<Package>/API/Components.md` (or `docs/packages/Core/API/Components/`).

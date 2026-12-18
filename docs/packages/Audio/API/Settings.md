# Audio Settings API Reference

Audio settings components connect directly to the audio navigator and Redux state. They render the appropriate control variant (slider, slider with presets, or number field) based on the `settings.keys` configuration in `ThAudioPreferences`.

All components accept a `standalone` prop. When `true` (the default), the component renders without additional wrapper styling — useful when embedding outside the default settings panel.

## StatefulAudioAutoPlay

Toggle for continuous play. It renders the shared [`StatefulAutoPlay`](#statefulautoplay).

```typescript
interface StatefulAudioAutoPlayProps {
  standalone?: boolean;
}
```

## StatefulAutoPlay

Shared by the audio player and read aloud standalone, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. When enabled, playback goes on from one fragment and track to the next. When disabled, it pauses where the next button goes, as `affordances.next` sets: at the next timeline item with `"timeline"` or `"toc"`, or at the end of the track with `"readingOrder"`.

```typescript
interface StatefulSettingsItemProps {
  standalone?: boolean;
}
```

It uses `useAutoPlaySetting`, which reads and updates `audioSettings.autoPlay` or `readAloudSettings.standaloneAutoPlay` from the reader profile. The player turns it, with the sleep timer, into the navigator's `autoPause`.

## StatefulAudioSkipInterval

Unified skip interval control — sets both forward and backward skip durations to the same value.

```typescript
interface StatefulAudioSkipIntervalProps {
  standalone?: boolean;
}
```

Renders as a preset group, slider with presets, slider, or number field depending on `settings.keys.skipInterval.variant`. Defaults to `presetsGroup`. Updates both `skipForwardInterval` and `skipBackwardInterval` in Redux simultaneously.

> [!NOTE]
> Use either `StatefulAudioSkipInterval` **or** the pair `StatefulAudioSkipBackwardInterval` + `StatefulAudioSkipForwardInterval` — not both. Including both in `settings.order` will trigger a console warning from `createAudioPreferences`.

## StatefulAudioSkipBackwardInterval

Independent control for the backward skip duration.

```typescript
interface StatefulAudioSkipBackwardIntervalProps {
  standalone?: boolean;
}
```

Renders based on `settings.keys.skipBackwardInterval.variant`. Defaults to `presetsGroup`. Updates only `skipBackwardInterval` in Redux.

## StatefulAudioSkipForwardInterval

Independent control for the forward skip duration.

```typescript
interface StatefulAudioSkipForwardIntervalProps {
  standalone?: boolean;
}
```

Renders based on `settings.keys.skipForwardInterval.variant`. Defaults to `presetsGroup`. Updates only `skipForwardInterval` in Redux.

## Common Features

All settings components share these characteristics:

- **Preference Integration**: Direct integration with the preferences system
- **Audio Navigation**: Real-time updates to the audio player
- **Redux State**: Centralized state management for applied settings
- **Accessibility**: ARIA attributes and keyboard navigation support
- **Styling**: Consistent styling through CSS modules

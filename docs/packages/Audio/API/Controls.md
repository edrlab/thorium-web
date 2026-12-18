# Audio Controls API Reference

Audio control components are fully self-contained — they connect to the navigator, Redux state, and preferences internally. They are exported from `@edrlab/thorium-web/audio`.

## Composite Controls

### StatefulAudioMediaActions

Renders the primary action bar. Components and their order are driven by the plugin registry's `primaryAudioActionsMap` and `actions.primary.displayOrder` in preferences. Controls are disabled when the track is not ready or stalled.

```typescript
interface StatefulAudioMediaActionsProps {}
```

### PlaybackActionPair

Renders a plugin action as a button `Trigger` and its `Target`, sharing the trigger’s ref so the target opens from it. Used by the audio and read-aloud players’ actions bars, and also exported from the `divina`, `epub`, `webpub` and `reader` packages.

```typescript
interface PlaybackActionPairProps {
  action: ActionComponent; // { Trigger, Target? } from the plugin registry
}
```

### StatefulAudioPlaybackControls

Renders the standard playback row: previous track, skip backward, play/pause, skip forward, next track. All buttons are automatically disabled based on track readiness and stall state.

```typescript
interface StatefulAudioPlaybackControlsProps {}
```

### StatefulAudioProgressBar

Seekable progress bar showing elapsed time, remaining time, an optional chapter label, seekable range overlays, and timeline segment ticks (when configured). Disabled when the track is not ready or stalled. Pressing Escape blurs the slider.

The progress bar appearance is controlled by the `progressBar.variant` preference:
- `ThAudioProgressBarVariant.normal`: Standard progress bar
- `ThAudioProgressBarVariant.segmented`: Shows timeline segment ticks with hover tooltips

```typescript
interface StatefulAudioProgressBarProps {}
```

## Individual Controls

### StatefulPlayPauseButton

Play/pause toggle. Icon and aria-label update based on current playback status. Playing over a visual navigator enables immersive mode.

Shared with the read-aloud players, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. It renders no class of its own: `StatefulAudioPlaybackControls` passes `.thorium_web_audioPlayback_audioPlayPauseButton`.

```typescript
interface StatefulPlayPauseButtonProps {
  ref?: React.Ref<HTMLButtonElement>;
  id?: string;
  className: string;
  isDisabled?: boolean;
}
```

### StatefulPreviousTrackButton

Navigates to the previous track. Automatically disabled at the start of the publication.

```typescript
interface StatefulPreviousTrackButtonProps {
  isDisabled?: boolean;
}
```

### StatefulNextTrackButton

Navigates to the next track. Automatically disabled at the end of the publication.

```typescript
interface StatefulNextTrackButtonProps {
  isDisabled?: boolean;
}
```

### StatefulSkipBackwardButton

In audio, skips backward by `skipBackwardInterval` seconds. Icon updates dynamically (replay 5/10/30s or generic) based on the configured interval. In read aloud, goes to the previous sentence or paragraph, with the generic replay icon.

Shared with the read-aloud players, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. It renders no class or label of its own: `StatefulAudioPlaybackControls` passes `.thorium_web_audioPlayback_audioSkipBackwardButton` and “Skip backward”, the read aloud players the label of `useReadAloudSkipLabels`.

```typescript
interface StatefulSkipBackwardButtonProps {
  className: string;
  label: string;
  isDisabled?: boolean;
}
```

### StatefulSkipForwardButton

In audio, skips forward by `skipForwardInterval` seconds. Icon updates dynamically (forward 5/10/30s or generic) based on the configured interval. In read aloud, goes to the next sentence or paragraph, with the generic forward icon.

Shared with the read-aloud players, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. It renders no class or label of its own: `StatefulAudioPlaybackControls` passes `.thorium_web_audioPlayback_audioSkipForwardButton` and “Skip forward”, the read aloud players the label of `useReadAloudSkipLabels`.

```typescript
interface StatefulSkipForwardButtonProps {
  className: string;
  label: string;
  isDisabled?: boolean;
}
```

### StatefulAudioVolumeTrigger, StatefulAudioVolumeContainer

Volume button that opens a slider: vertical in popovers, horizontal in other sheets. The button icon changes dynamically between mute, low, medium, high, and off states based on the current volume level. Not rendered on iOS, where volume can’t be set.

They render the shared `StatefulVolumeTrigger` and `StatefulVolumeContainer` with the audio classes (`.thorium_web_volume_*`), and take the plugin’s `StatefulActionTriggerProps` and `StatefulActionContainerProps`.

### StatefulVolumeTrigger, StatefulVolumeContainer

Shared by the audio and read-aloud players, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. They render no class of their own, and use `useVolumeAction`, which reads and sets the volume of the current profile. They render on iOS too: hiding them there is up to the audio actions, as it only applies to media element volume.

```typescript
interface StatefulVolumeTriggerProps extends StatefulActionTriggerProps {
  className: string;                  // The button
}

interface StatefulVolumeContainerProps extends StatefulActionContainerProps {
  className: string;                  // The sheet
  compounds: {
    slider: { className: string };
    sliderTrack: { className: string };
    sliderThumb: { className: string };
  };
}
```

### StatefulAudioPlaybackRateTrigger, StatefulAudioPlaybackRateContainer

Playback rate button that opens a popover with a configurable control. Displays the current rate as a label (e.g. `1.5×`). The popover content renders as a slider, slider with presets, or number field based on `settings.keys.playbackRate.variant`.

They render the shared `StatefulPlaybackRateTrigger` and `StatefulPlaybackRateContainer` with the audio classes (`.thorium_web_playbackRate_*`), and take the plugin’s `StatefulActionTriggerProps` and `StatefulActionContainerProps`.

### StatefulPlaybackRateTrigger, StatefulPlaybackRateContainer

Shared by the audio and read-aloud players, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. They render no class of their own, and use `usePlaybackRateAction`, which reads and sets the rate of the current profile. In read aloud, they are disabled when the voice can’t change its rate.

```typescript
interface StatefulPlaybackRateTriggerProps extends StatefulActionTriggerProps {
  className: string;                  // The button
  compounds: {
    label: { className: string };     // The current rate, e.g. 1.5×
  };
}

interface StatefulPlaybackRateContainerProps extends StatefulActionContainerProps {
  className: string;                  // The sheet
  compounds: {
    slider: { className: string };      // Wrapper of the slider and slider-with-presets variants
    numberField: { className: string }; // Wrapper of the number field variant
  };
}
```

### StatefulAudioSleepTimerTrigger, StatefulAudioSleepTimerContainer

Sleep timer button with preset or custom duration modes. Shows a remaining-time badge when active. Automatically pauses playback when the timer expires.

Supports both duration-based presets (15, 30, 45, 60, 90 minutes) and content-based presets:

- **endOfResource**: Pause at the end of the current track/resource
- **endOfFragment**: Pause at the end of the current fragment

Both pause through the navigator's `autoPause` preference, and are cleared once they have paused playback. `endOfFragment` pauses at the next timeline item when `affordances.next` is `"timeline"` or `"toc"`, and at the end of the track with `"readingOrder"`.

They render the shared `StatefulSleepTimerTrigger` and `StatefulSleepTimerContainer` with the audio classes (`.thorium_web_sleepTimer_*`), and take the plugin’s `StatefulActionTriggerProps` and `StatefulActionContainerProps`.

### StatefulSleepTimerTrigger, StatefulSleepTimerContainer

Shared by the audio and read-aloud players, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. They render no class of their own, and use `useSleepTimerAction`, which reads and sets the timer of the current profile. `useSleepTimerCountdown` runs the countdown and pauses playback; call it where the player is always mounted.

```typescript
interface StatefulSleepTimerTriggerProps extends StatefulActionTriggerProps {
  className: string;                  // The button
  compounds: {
    label: { className: string };     // The remaining-time badge
  };
}

interface StatefulSleepTimerContainerProps extends StatefulActionContainerProps {
  className: string;                  // The sheet
  compounds: {
    listbox: { className: string };
    listboxItem: { className: string };
    durationField: { className: string };
    instruction: { className: string };
    inputs: { className: string };
    fieldGroup: { className: string };
    fieldInput: { className: string };
    unitLabel: { className: string };
    remaining: { className: string };
    startButton: { className: string };
    cancelButton: { className: string };
  };
}
```

### StatefulAudioRemotePlaybackTrigger

Remote playback button of the header, casting the audio through the browser’s device picker. Its icon shows whether a device is connected, and whether connecting failed. Not rendered when no device is available, or with `contentProtection.disableRemotePlayback`. It renders the shared `StatefulRemotePlaybackTrigger`.

### StatefulRemotePlaybackTrigger

Shared by the audio player and read aloud, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. It renders no class of its own, and uses `useRemotePlaybackAction`, which reads the remote playback of the current profile. It takes the plugin’s `StatefulActionTriggerProps`.

### StatefulAudioTocTrigger, StatefulAudioTocContainer

Trigger and container of the `ThAudioActionKeys.toc` action. They render the shared `StatefulPlaybackTocTrigger` and `StatefulPlaybackTocContainer` with the audio class (`.thorium_web_audioToc_button`).

### StatefulPlaybackTocTrigger, StatefulPlaybackTocContainer

The table of contents button, and its sheet with a filterable, expandable TOC tree. Selecting an entry goes there, and enables immersive mode over a visual navigator. Supports RTL. The trigger requires a `className`.

**Features:**
- Through `usePlaybackTocAction`, the action key, disabled state and navigation of the current profile
- In audio, goes to the selected entry, disabled while the track is not ready or stalled
- In read aloud, reads from the selected entry, disabled until read aloud has loaded

## Shared with Read Aloud

The volume, playback rate, sleep timer and TOC actions also make up the read-aloud player’s actions, and the playback buttons its controls, styled with read-aloud classes instead of the audio ones. They pick their context from the preferences provider they are rendered in:

- **In the audio player** (`ThAudioPreferencesProvider`): audio preferences, the audio navigator and the `audioSettings` / `player` state, as described above.
- **With read aloud** (`ThReadAloudPreferencesProvider`): its preferences, the read-aloud navigator and the `readAloudSettings` / `readAloudPlayer` state. They are disabled until read-aloud has loaded, and the playback rate also when the current voice can’t change its rate.

In read-aloud, the sleep timer only supports durations: the end of resource and end of fragment presets have no effect there, and its default presets don’t include them.

### StatefulPlayerLayout

The player’s compact and expanded layouts. It renders the components of `compact` in a single column while they fit, then those of `expanded.start` and `expanded.end` in two columns. Before switching, it shrinks the element in `coverRef` down to its `min-height`, through `--th-layout-constraints-cover`.

```typescript
interface StatefulPlayerLayoutProps<T extends string> {
  compact: T[];
  expanded: { start: T[]; end: T[] };
  group: [T, T];                 // Wrapped together in the compact layout when adjacent
  coverRef: RefObject<HTMLElement | null>;
  renderComponent: (component: T) => React.ReactNode;
  className: string;             // The compact layout
  compounds: {
    expanded: { className: string };
    expandedStart: { className: string };
    expandedEnd: { className: string };
    group: { className: string };
  };
}
```

### StatefulPlayerHeader

The player’s header: the back link when `theming.header.backLink` is set, then the collapsible actions in `prefs`.

```typescript
interface StatefulPlayerHeaderProps {
  actionKeys: string[];
  prefs: CollapsiblePref;        // displayOrder, collapse and keys
  className: string;
  compounds: {
    backLink: { className: string };
    actions: { className: string };
    overflowMenu: { className: string };
  };
}
```

See [Read Aloud](../../../customization/ReadAloud.md) for configuring them.

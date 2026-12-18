# Audio Hooks API Reference

## useAudioNavigator

Provides access to the Readium `AudioNavigator` instance and all playback/navigation methods. See the [Core Hooks API](../../Core/API/Hooks.md#audio-navigator-hook) for the full interface reference.

> [!IMPORTANT]
> Import from `@edrlab/thorium-web/audio` when used alongside Stateful Components, not from `@edrlab/thorium-web/core/hooks`. All components must share the same navigator instance.

```tsx
import { useAudioNavigator } from "@edrlab/thorium-web/audio";

const MyControls = () => {
  const { play, pause, isPlaying, seek } = useAudioNavigator();

  return (
    <button onClick={ () => isPlaying() ? pause() : play() }>
      { isPlaying() ? "Pause" : "Play" }
    </button>
  );
};
```

## Playback Hooks

Shared by the audio and read-aloud players, and also exported from the `divina`, `epub`, `webpub` and `reader` packages. They pick the audio or read-aloud state from the reader profile, and return the same shape in both.

### usePlaybackStatus

```typescript
const { isPlaying, isLoading } = usePlaybackStatus();
```

- `isPlaying`: whether playback is running
- `isLoading`: in audio, the track is not ready or stalled; in read aloud, the read-aloud navigator is loading

### useVolumeAction, usePlaybackRateAction, useSleepTimerAction

State and setters of the volume, playback rate and sleep timer actions, used by their shared triggers and containers.

```typescript
const { actionKey, config, range, volume, isDisabled, updateVolume } = useVolumeAction();
const { actionKey, config, range, presets, playbackRate, isDisabled, updatePlaybackRate } = usePlaybackRateAction();
const {
  actionKey, config, remainingSeconds, duration, onTrackEnd, onFragmentEnd, isPlaying, isDisabled,
  setRemainingSeconds, setDuration, setOnTrackEnd, setOnFragmentEnd
} = useSleepTimerAction();
```

- `actionKey`: the action key of the current profile, e.g. `ThAudioActionKeys.volume` or `ThReadAloudActionKeys.volume`
- `config`: the action’s preferences. The read-aloud sleep timer’s has no `"endOfResource"` and `"endOfFragment"` presets
- `range`: the configured range, narrowed to the range the navigator supports
- `duration`: the seconds the running sleep timer started with, to tell which preset is selected
- `onTrackEnd`, `onFragmentEnd`: always `false` in read aloud, which has no track or fragment

### useAutoPlaySetting

State and setter of the auto play setting, used by the shared [`StatefulAutoPlay`](./Settings.md#statefulautoplay).

```typescript
const { autoPlay, setAutoPlay } = useAutoPlaySetting();
```

- `autoPlay`: `audioSettings.autoPlay` in audio, `readAloudSettings.autoPlay` in read aloud
- `setAutoPlay`: stores a new value. The player turns it into the navigator’s `autoPause`

### useRemotePlaybackAction

State of the remote playback action, used by its shared trigger.

```typescript
const { actionKey, token, remotePlayback, remotePlaybackState, isProtected, setError } = useRemotePlaybackAction();
```

- `actionKey`: `ThAudioActionKeys.remotePlayback` or `ThReadAloudActionKeys.remotePlayback`
- `token`: the action’s tokens
- `remotePlayback`: the `RemotePlayback` object of the media element playing; in read aloud, only while media overlays are read
- `remotePlaybackState`: `"connecting"`, `"connected"`, `"disconnected"`, `"error"` or `null`
- `isProtected`: whether `contentProtection.disableRemotePlayback` is set, in audio
- `setError()`: marks connecting as failed

### usePlaybackTocAction

```typescript
const { actionKey, isDisabled, goToEntry } = usePlaybackTocAction();
```

- `actionKey`: `ThAudioActionKeys.toc` or `ThReadAloudActionKeys.toc`
- `isDisabled`: in audio, the track is not ready or stalled; in read aloud, it has not loaded or is loading
- `goToEntry(href, cb)`: in audio, goes to `href`; in read aloud, reads from it. Calls `cb` once there

### usePlayerLayout

```typescript
const { isExpanded } = usePlayerLayout(wrapperRef, coverRef);
```

Whether the player switches to its expanded layout, as `StatefulPlayerLayout` does: when the content of `wrapperRef` overflows once the element in `coverRef` has shrunk down to its `min-height`. It switches back when the wrapper is taller than the compact layout needed.

### useSleepTimerCountdown

Runs the sleep timer’s countdown, and pauses playback when it ends. Call it where the player is always mounted, as the sleep timer’s container is not.

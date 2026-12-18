"use client";

import { SliderProps, SliderThumbProps, SliderTrackProps } from "react-aria-components";
import { OverlayContainerProps, PositionProps } from "react-aria";

import { WithRef } from "../customTypes";
import { SeekableRange, ThPlaybackProgress, TimelineSegment } from "../Playback/ThPlaybackProgress";

export interface ThAudioProgressProps {
  isDisabled?: boolean;
  currentTime: number;
  duration: number;
  playbackRate?: number;
  onSeek: (time: number) => void;
  currentChapter?: string;
  seekableRanges?: SeekableRange[];
  hoverLabel?: string;
  onHoverProgression?: (progression: number | null) => void;
  segments?: TimelineSegment[];
  compounds?: {
    wrapper?: React.HTMLAttributes<HTMLDivElement>;
    current?: React.HTMLAttributes<HTMLDivElement>;
    slider?: WithRef<SliderProps, HTMLDivElement>;
    track?: WithRef<SliderTrackProps, HTMLDivElement>;
    thumb?: WithRef<SliderThumbProps, HTMLDivElement>;
    elapsedTime?: React.HTMLAttributes<HTMLSpanElement>;
    remainingTime?: React.HTMLAttributes<HTMLSpanElement>;
    seekableRange?: React.HTMLAttributes<HTMLDivElement>;
    fragmentTick?: React.HTMLAttributes<HTMLDivElement>;
    tooltip?: WithRef<PositionProps & React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
    overlayContainer?: OverlayContainerProps;
  };
}

const formatTime = (seconds: number) => {
  if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return hrs > 0
    ? `${ hrs }:${ mins.toString().padStart(2, "0") }:${ secs.toString().padStart(2, "0") }`
    : `${ mins }:${ secs.toString().padStart(2, "0") }`;
};

export const ThAudioProgress = ({
  currentTime,
  duration,
  playbackRate = 1,
  compounds,
  ...props
}: ThAudioProgressProps) => {
  const { elapsedTime, remainingTime, ...sharedCompounds } = compounds ?? {};

  return (
    <ThPlaybackProgress
      { ...props }
      value={ currentTime }
      maxValue={ duration || 0 }
      seekTolerance={ 1 }
      formatLabels={ (time) => ({
        start: formatTime(time / playbackRate),
        end: formatTime(Math.max(0, (duration - time) / playbackRate))
      }) }
      compounds={{
        ...sharedCompounds,
        startLabel: elapsedTime,
        endLabel: remainingTime
      }}
    />
  );
};

"use client";

import { useRef, useState, useEffect } from "react";

import {
  Slider,
  SliderProps,
  SliderThumb,
  SliderThumbProps,
  SliderTrack,
  SliderTrackProps
} from "react-aria-components";
import { useOverlayPosition, OverlayContainer, OverlayContainerProps, PositionProps, useObjectRef, useId, VisuallyHidden } from "react-aria";

import { WithRef } from "../customTypes";

export interface SeekableRange {
  start: number;
  end: number;
}

export interface TimelineSegment {
  title?: string;
  timestamp: number;
  percentage: number;
}

export interface ThPlaybackProgressProps {
  isDisabled?: boolean;
  value: number;
  minValue?: number;
  maxValue: number;
  onSeek: (value: number) => void;
  // How close the value must get to a seek target before it replaces the dragged value
  seekTolerance: number;
  formatLabels?: (value: number) => { start: string; end: string };
  // Describes the value to assistive technologies, and is announced while seeking
  formatDescription?: (value: number) => string;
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
    startLabel?: React.HTMLAttributes<HTMLSpanElement>;
    endLabel?: React.HTMLAttributes<HTMLSpanElement>;
    seekableRange?: React.HTMLAttributes<HTMLDivElement>;
    fragmentTick?: React.HTMLAttributes<HTMLDivElement>;
    tooltip?: WithRef<PositionProps & React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>;
    overlayContainer?: OverlayContainerProps;
  };
}

export const ThPlaybackProgress = ({
  isDisabled,
  value,
  minValue = 0,
  maxValue,
  onSeek,
  seekTolerance,
  formatLabels,
  formatDescription,
  currentChapter,
  seekableRanges,
  hoverLabel,
  onHoverProgression,
  segments,
  compounds
}: ThPlaybackProgressProps) => {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const overlayRef = useObjectRef(compounds?.tooltip?.ref);
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragValue, setDragValue] = useState(0);
  const seekTargetRef = useRef<number | null>(null);

  // Clear drag state once the value has caught up to the seek target
  useEffect(() => {
    if (seekTargetRef.current === null) return;
    if (Math.abs(value - seekTargetRef.current) < seekTolerance) {
      seekTargetRef.current = null;
      setIsDragging(false);
    }
  }, [value, seekTolerance]);

  const overlayConfig = compounds?.tooltip || {};
  const placement = overlayConfig.placement || "top";
  const offset = overlayConfig.offset !== undefined ? overlayConfig.offset : 8;

  const { overlayProps, updatePosition } = useOverlayPosition({
    targetRef: anchorRef,
    overlayRef,
    placement,
    offset,
    isOpen
  });

  const displayValue = isDragging ? dragValue : value;
  const labels = formatLabels?.(displayValue);
  const description = formatDescription?.(displayValue);
  const descriptionId = useId();

  const span = maxValue - minValue;

  const validSeekableRanges = span > 0
    ? (seekableRanges ?? []).filter(r => r.end <= maxValue)
    : [];

  const handleTrackMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const raw = (e.clientX - rect.left) / rect.width;
    const x = Math.max(0, Math.min(1, raw));
    if (anchorRef.current) {
      anchorRef.current.style.left = `${ x * 100 }%`;
      anchorRef.current.style.right = "";
      updatePosition();
    }
    if (!isOpen) setIsOpen(true);
    onHoverProgression?.(x);
  };

  const handleTrackMouseLeave = () => {
    setIsOpen(false);
    onHoverProgression?.(null);
  };

  const { onMouseMove, onMouseLeave, ...trackProps } = compounds?.track ?? {};

  return (
    <div { ...compounds?.wrapper }>
      { currentChapter && (
        <div { ...compounds?.current }>
          { currentChapter }
        </div>
      ) }
      <Slider
        value={ displayValue }
        minValue={ minValue }
        maxValue={ maxValue || minValue }
        onChange={ (value) => {
          const v = Array.isArray(value) ? value[0] : value;
          setIsDragging(true);
          setDragValue(v);
        } }
        onChangeEnd={ (value) => {
          const v = Array.isArray(value) ? value[0] : value;
          seekTargetRef.current = v;
          onSeek(v);
        } }
        isDisabled={ !!isDisabled }
        { ...compounds?.slider }
      >
        <SliderTrack
          onMouseMove={ (e) => { handleTrackMouseMove(e); onMouseMove?.(e); } }
          onMouseLeave={ (e) => { handleTrackMouseLeave(); onMouseLeave?.(e); } }
          { ...trackProps }
        >
          { validSeekableRanges.map((range, i) => (
            <div
              key={ i }
              { ...compounds?.seekableRange }
              style={{
                left: `${ ((range.start - minValue) / span) * 100 }%`,
                width: `${ ((range.end - range.start) / span) * 100 }%`,
                ...compounds?.seekableRange?.style,
              }}
            />
          )) }
          { segments?.map((segment, i) => (
            <div
              key={ `segment-${ i }` }
              { ...compounds?.fragmentTick }
              style={{
                position: "absolute",
                left: `${ segment.percentage }%`,
                ...compounds?.fragmentTick?.style,
              }}
            />
          )) }
          <span
            ref={ anchorRef }
            style={{ position: "absolute", left: "0%", width: 0, height: "100%", top: 0 }}
            aria-hidden="true"
          />
          <SliderThumb
            { ...compounds?.thumb }
            aria-describedby={ [description && descriptionId, compounds?.thumb?.["aria-describedby"]].filter(Boolean).join(" ") || undefined }
          />
        </SliderTrack>
      </Slider>
      { isOpen && hoverLabel && (
        <OverlayContainer { ...compounds?.overlayContainer }>
          <div
            ref={ overlayRef }
            { ...overlayConfig }
            style={{ ...overlayProps.style, ...overlayConfig.style }}
          >
            { hoverLabel }
          </div>
        </OverlayContainer>
      ) }
      { description && (
        <>
          <VisuallyHidden id={ descriptionId }>{ description }</VisuallyHidden>
          <VisuallyHidden aria-live="polite">{ isDragging ? description : "" }</VisuallyHidden>
        </>
      ) }
      { labels && (
        <>
          <span { ...compounds?.startLabel } aria-hidden="true">{ labels.start }</span>
          <span { ...compounds?.endLabel } aria-hidden="true">{ labels.end }</span>
        </>
      ) }
    </div>
  );
};

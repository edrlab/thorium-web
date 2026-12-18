import { AudioAutoPause } from "@readium/navigator";
import { ThNavigationAffordance } from "@/preferences/models";

export interface PlaybackAutoPauseInputs {
  autoPlay: boolean;
  nextAffordance: ThNavigationAffordance;
  sleepOnFragmentEnd: boolean;
  sleepOnTrackEnd: boolean;
}

// The strictest pause among the sleep timer's and autoPlay's. A fragment ends where the next button goes.
export const getPlaybackAutoPause = ({
  autoPlay,
  nextAffordance,
  sleepOnFragmentEnd,
  sleepOnTrackEnd
}: PlaybackAutoPauseInputs): AudioAutoPause => {
  const pausesAtFragmentEnd = sleepOnFragmentEnd || !autoPlay;
  if (pausesAtFragmentEnd && nextAffordance !== ThNavigationAffordance.readingOrder) return AudioAutoPause.timelineItem;
  if (pausesAtFragmentEnd || sleepOnTrackEnd) return AudioAutoPause.resource;
  return AudioAutoPause.none;
};

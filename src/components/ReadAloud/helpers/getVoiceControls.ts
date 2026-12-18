import { ReadiumSpeechVoice } from "@readium/navigator";

import { ReadAloudVoiceControls } from "@/lib/readAloudPlayerReducer";

// Voices that don't report a control support it
export const getVoiceControls = (voice: ReadiumSpeechVoice | null): ReadAloudVoiceControls => ({
  boundary: voice?.controls?.boundary !== false,
  speed: voice?.controls?.speed !== false,
  pitch: voice?.controls?.pitch !== false
});

// Recorded audio can change speed, and its text ranges are highlighted as words
export const mediaOverlayControls: ReadAloudVoiceControls = {
  boundary: true,
  speed: true,
  pitch: false
};

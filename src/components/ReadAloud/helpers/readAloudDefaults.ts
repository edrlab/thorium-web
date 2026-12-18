import { IReadAloudDefaults } from "@readium/navigator";

// Pinned rather than left to the navigator's own defaults
export const readAloudDefaults: IReadAloudDefaults = {
  segmentation: "sentence",
  format: "plain",
  verbosity: "none",
  mediaOverlay: true,
  interruptions: {
    abbreviation: "after",
    biblioref: "never",
    glossref: "never",
    noteref: "after",
    pagebreak: "never"
  }
};

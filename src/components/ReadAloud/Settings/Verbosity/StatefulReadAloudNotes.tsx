"use client";

import { ThReadAloudKeys } from "@/preferences";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulReadAloudInterruption } from "./StatefulReadAloudInterruption";

export const StatefulReadAloudNotes = ({ standalone = true }: StatefulSettingsItemProps) => {
  return <StatefulReadAloudInterruption standalone={ standalone } settingKey={ ThReadAloudKeys.notes } role="noteref" />;
}

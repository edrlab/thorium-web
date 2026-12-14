"use client";

import { ThReadAloudKeys } from "@/preferences";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulReadAloudInterruption } from "./StatefulReadAloudInterruption";

export const StatefulReadAloudAbbreviations = ({ standalone = true }: StatefulSettingsItemProps) => {
  return <StatefulReadAloudInterruption standalone={ standalone } settingKey={ ThReadAloudKeys.abbreviations } role="abbreviation" />;
}

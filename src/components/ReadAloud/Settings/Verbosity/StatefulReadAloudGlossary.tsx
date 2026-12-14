"use client";

import { ThReadAloudKeys } from "@/preferences";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulReadAloudInterruption } from "./StatefulReadAloudInterruption";

export const StatefulReadAloudGlossary = ({ standalone = true }: StatefulSettingsItemProps) => {
  return <StatefulReadAloudInterruption standalone={ standalone } settingKey={ ThReadAloudKeys.glossary } role="glossref" />;
}

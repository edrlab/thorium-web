"use client";

import { ThReadAloudKeys } from "@/preferences";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulReadAloudInterruption } from "./StatefulReadAloudInterruption";

export const StatefulReadAloudBibliography = ({ standalone = true }: StatefulSettingsItemProps) => {
  return <StatefulReadAloudInterruption standalone={ standalone } settingKey={ ThReadAloudKeys.bibliography } role="biblioref" />;
}

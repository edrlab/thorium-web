"use client";

import { ThReadAloudKeys } from "@/preferences";

import { StatefulSettingsItemProps } from "../../../Settings/models/settings";

import { StatefulReadAloudInterruption } from "./StatefulReadAloudInterruption";

export const StatefulReadAloudPageBreaks = ({ standalone = true }: StatefulSettingsItemProps) => {
  return <StatefulReadAloudInterruption standalone={ standalone } settingKey={ ThReadAloudKeys.pageBreaks } role="pagebreak" />;
}

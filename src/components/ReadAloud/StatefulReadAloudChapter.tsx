"use client";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";

import { useAppSelector } from "@/lib/hooks";

export const StatefulReadAloudChapter = () => {
  const chapter = useAppSelector(state => state.readAloudPlayer.navigation.chapter);

  return chapter ? <p className={ readAloudStyles.playerChapter }>{ chapter }</p> : null;
};

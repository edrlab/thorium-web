"use client";

import { Ref, useMemo } from "react";

import readAloudStyles from "./assets/styles/thorium-web.readAloud.module.css";
import readerSharedUI from "../assets/styles/thorium-web.button.module.css";

import ExpandIcon from "./assets/icons/expand_less.svg";
import ReadAloudIcon from "./assets/icons/text_to_speech.svg";

import { ThActionEntry, ThActionsBar } from "@/core/Components/Actions/ThActionsBar";
import { ThMiniPlayerTypes } from "@/preferences/models";

import { StatefulActionIcon } from "../Actions/Triggers/StatefulActionIcon";
import { StatefulCollapsibleActionsBar } from "../Actions/StatefulCollapsibleActionsBar";
import { ThMiniPlayer } from "@/core/Components/Playback/ThMiniPlayer";
import { ThPlaybackControls } from "@/core/Components/Playback/ThPlaybackControls";
import { ThCloseButton } from "@/core/Components/Buttons/ThCloseButton";
import { StatefulReadAloudPreviousButton } from "./StatefulReadAloudPreviousButton";
import { StatefulSkipBackwardButton } from "../Playback/controls/StatefulSkipBackwardButton";
import { StatefulPlayPauseButton } from "../Playback/controls/StatefulPlayPauseButton";
import { StatefulSkipForwardButton } from "../Playback/controls/StatefulSkipForwardButton";
import { StatefulReadAloudNextButton } from "./StatefulReadAloudNextButton";

import { useNavigator } from "@/core/Navigator";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useSharedPreferences } from "@/preferences/hooks/useSharedPreferences";
import { usePlugins } from "@/components/Plugins/PluginProvider";
import { useReadAloudLanguage } from "./Hooks/useReadAloudLanguage";
import { useReadAloudState } from "./Hooks/useReadAloudState";
import { useReadAloudSkipLabels } from "./Hooks/useReadAloudSkipLabels";
import { useReadAloudMiniPlayerType } from "./Hooks/useReadAloudMiniPlayerType";
import { usePlayPauseFocus } from "./Hooks/usePlayPauseFocus";
import { useI18n } from "@/i18n/useI18n";

import { useAppSelector } from "@/lib/hooks";

import { useCoverUrlResolver } from "@/core/Hooks/useCoverUrlResolver";

import classNames from "classnames";

export const StatefulReadAloudMiniPlayer = ({
  ref,
  playerActionsRef
}: {
  ref?: Ref<HTMLElement>;
  playerActionsRef?: Ref<HTMLDivElement>;
}) => {
  const { t } = useI18n();
  const { readAloud } = useNavigator();
  const progress = useAppSelector(state => state.publication.progress);
  const chapter = useAppSelector(state => state.readAloudPlayer.navigation.chapter);
  const coverUrl = useAppSelector(state => state.readAloudPlayer.metadata?.coverUrl);
  const language = useReadAloudLanguage();
  const scriptMode = useAppSelector(state => state.publication.scriptMode);
  const isLoading = useAppSelector(state => state.readAloudPlayer.status === "loading");
  const { setActive, setExpanded } = useReadAloudState();
  const miniPlayerType = useReadAloudMiniPlayerType();
  const { preferences } = useReadAloudPreferences();
  const { theming } = useSharedPreferences();
  const { readAloudActionsMap } = usePlugins();
  const resolveCoverUrl = useCoverUrlResolver();

  const miniPlayerActions = preferences.actions.miniPlayer;
  const actionsKeys = preferences.actions.keys;

  // The metadata follows the publication's script, not its reading progression, so vertical CJK stays ltr
  const metadataDir = scriptMode === "rtl" ? "rtl" : "ltr";

  const isDisabled = !readAloud || isLoading;
  const isControlsOnly = miniPlayerType === ThMiniPlayerTypes.controlsOnly;
  const playPauseRef = usePlayPauseFocus(isDisabled);
  const skipLabels = useReadAloudSkipLabels();

  const actionItems = useMemo(() => {
    const actionsItems: ThActionEntry<string>[] = [];

    miniPlayerActions.displayOrder.forEach((key) => {
      const action = readAloudActionsMap[key];
      if (action) {
        actionsItems.push({ key, Trigger: action.Trigger, Target: action.Target });
      } else {
        console.warn(`Action key "${ key }" not found in the plugin registry while present in preferences.`);
      }
    });

    return actionsItems;
  }, [miniPlayerActions.displayOrder, readAloudActionsMap]);

  return (
    <ThMiniPlayer
      ref={ ref }
      className={ classNames(readAloudStyles.miniPlayer, isControlsOnly && readAloudStyles.miniPlayerControlsOnly) }
      aria-label={ t("reader.actions.readAloud.compact") }
      heading={ isControlsOnly ? undefined : progress?.title || "" }
      subheading={ isControlsOnly ? undefined : chapter ?? undefined }
      onExpand={ () => setExpanded(true) }
      expandLabel={ t("reader.playback.actions.expandPlayer.descriptive") }
      cover={ isControlsOnly ? undefined : coverUrl
        ? <img className={ readAloudStyles.miniPlayerCover } src={ resolveCoverUrl(coverUrl) } alt="" crossOrigin="anonymous" />
        : <span className={ classNames(readAloudStyles.miniPlayerCover, readAloudStyles.miniPlayerCoverPlaceholder) }>
            <ReadAloudIcon aria-hidden="true" focusable="false" />
          </span>
      }
      playerActions={
        <ThActionsBar
          ref={ playerActionsRef }
          className={ readAloudStyles.miniPlayerPlayerActionsBar }
          aria-label={ t("reader.readAloud.player.actions") }
        >
          <StatefulActionIcon
            aria-label={ t("reader.playback.actions.expandPlayer.descriptive") }
            tooltipLabel={ t("reader.playback.actions.expandPlayer.descriptive") }
            placement="top"
            onPress={ () => setExpanded(true) }
          >
            <ExpandIcon aria-hidden="true" focusable="false" />
          </StatefulActionIcon>
          <ThCloseButton
            className={ readerSharedUI.closeButton }
            aria-label={ t("reader.actions.stopReadAloud.compact") }
            onPress={ () => setActive(false) }
            compounds={ {
              tooltipTrigger: {
                delay: theming.icon.tooltipDelay,
                closeDelay: theming.icon.tooltipDelay
              },
              tooltip: {
                className: readerSharedUI.tooltip,
                placement: "top"
              },
              label: t("reader.actions.stopReadAloud.compact")
            } }
          />
        </ThActionsBar>
      }
      controls={
        <ThPlaybackControls
          className={ readAloudStyles.miniPlayerPlaybackControls }
          aria-label={ t("audio.player.controls") }
        >
          <StatefulReadAloudPreviousButton isDisabled={ isDisabled } />
          <StatefulSkipBackwardButton
            className={ readAloudStyles.skipBackwardButton }
            label={ skipLabels.skipBackward }
            isDisabled={ isDisabled }
          />
          <StatefulPlayPauseButton
            ref={ playPauseRef }
            className={ readAloudStyles.playPauseButton }
            loadingClassName={ readAloudStyles.playPauseButtonLoading }
            isDisabled={ isDisabled }
          />
          <StatefulSkipForwardButton
            className={ readAloudStyles.skipForwardButton }
            label={ skipLabels.skipForward }
            isDisabled={ isDisabled }
          />
          <StatefulReadAloudNextButton isDisabled={ isDisabled } />
        </ThPlaybackControls>
      }
      actions={
        <StatefulCollapsibleActionsBar
          id="readAloud-miniPlayer-overflowMenu"
          className={ readAloudStyles.miniPlayerActionsBar }
          items={ actionItems }
          prefs={ { ...miniPlayerActions, keys: actionsKeys } }
          targetPlacement="top"
          aria-label={ t("reader.readAloud.player.mediaActions") }
        />
      }
      compounds={ {
        metadata: { className: readAloudStyles.miniPlayerMetadata, dir: metadataDir, lang: language },
        expandButton: {
          className: classNames(readAloudStyles.miniPlayerMetadata, readAloudStyles.miniPlayerExpandButton),
          dir: metadataDir,
          lang: language
        },
        text: { className: readAloudStyles.miniPlayerText },
        heading: { className: readAloudStyles.miniPlayerHeading },
        subheading: { className: readAloudStyles.miniPlayerSubheading },
        playerActions: { className: readAloudStyles.miniPlayerPlayerActions },
        controls: { className: readAloudStyles.miniPlayerControls },
        actions: { className: readAloudStyles.miniPlayerActions }
      } }
    />
  );
};

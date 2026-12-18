"use client";

import { useCallback, useEffect } from "react";

import {
  defaultReadAloudHighlightMain,
  defaultReadAloudHighlightSubpanel,
  defaultReadAloudProsodyMain,
  defaultReadAloudProsodySubpanel,
  defaultReadAloudVoiceMain,
  defaultReadAloudVoiceSubpanel,
  defaultReadAloudVerbosityMain,
  defaultReadAloudVerbositySubpanel,
  ThReadAloudActionKeys,
  ThReadAloudSettingsContainerKeys,
  ThSheetHeaderVariant
} from "@/preferences/models";
import { StatefulActionContainerProps } from "../../../Actions/models/actions";

import settingsStyles from "../../../Settings/assets/styles/thorium-web.reader.settings.module.css";

import { StatefulSheetWrapper } from "../../../Sheets/StatefulSheetWrapper";
import { StatefulReadAloudHighlightGroupContainer } from "../../Settings/Highlight/StatefulReadAloudHighlightGroup";
import { StatefulReadAloudProsodyGroupContainer } from "../../Settings/Prosody/StatefulReadAloudProsodyGroup";
import { StatefulReadAloudVoiceGroupContainer } from "../../Settings/Voice/StatefulReadAloudVoiceGroup";
import { StatefulReadAloudVerbosityGroupContainer } from "../../Settings/Verbosity/StatefulReadAloudVerbosityGroup";

import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { usePlugins } from "@/components/Plugins/PluginProvider";
import { useDocking } from "../../../Docking/hooks/useDocking";
import { useI18n } from "@/i18n/useI18n";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setActionOpen } from "@/lib/actionsReducer";
import { setReadAloudSettingsContainer } from "@/lib/readAloudPlayerReducer";

export const StatefulReadAloudSettingsContainer = (props: StatefulActionContainerProps) => {
  const { t } = useI18n();
  const { preferences } = useReadAloudPreferences();

  return (
    <StatefulReadAloudSettingsPanel
      { ...props }
      order={ preferences.settings.order }
      heading={ t("reader.playback.preferences.readAloud.title") }
      uniformPanelHeight
    />
  );
};

// The settings of `order`, with the groups' subpanels, under `heading`.
// `uniformPanelHeight` keeps the header in place when the sheet grows away from it, as in popovers opening upwards from the players.
export const StatefulReadAloudSettingsPanel = ({
  triggerRef,
  placement = "top",
  order,
  heading,
  uniformPanelHeight
}: StatefulActionContainerProps & {
  order: string[];
  heading: string;
  uniformPanelHeight: boolean;
}) => {
  const { preferences } = useReadAloudPreferences();
  const { t } = useI18n();
  const { settingsComponentsMap } = usePlugins();
  const profile = useAppSelector(state => state.reader.profile);
  const isOpen = useAppSelector(state => profile ? state.actions.keys[profile][ThReadAloudActionKeys.settings]?.isOpen ?? false : false);
  const contains = useAppSelector(state => state.readAloudPlayer.settingsContainer);
  const dispatch = useAppDispatch();

  const docking = useDocking(ThReadAloudActionKeys.settings);

  const settingItems = order;
  const voicePrefs = preferences.settings.voice;
  const highlightPrefs = preferences.settings.highlight;
  const prosodyPrefs = preferences.settings.prosody;
  const verbosityPrefs = preferences.settings.verbosity;

  const setOpen = useCallback((value: boolean) => {
    if (profile) {
      dispatch(setActionOpen({ key: ThReadAloudActionKeys.settings, isOpen: value, profile }));
    }
  }, [dispatch, profile]);

  const setInitial = useCallback(() => {
    dispatch(setReadAloudSettingsContainer(ThReadAloudSettingsContainerKeys.initial));
  }, [dispatch]);

  const isGroupNested = useCallback((key: string) => {
    const groupSettings = [
      voicePrefs?.main || defaultReadAloudVoiceMain,
      voicePrefs?.subPanel || defaultReadAloudVoiceSubpanel,
      highlightPrefs?.main || defaultReadAloudHighlightMain,
      highlightPrefs?.subPanel || defaultReadAloudHighlightSubpanel,
      prosodyPrefs?.main || defaultReadAloudProsodyMain,
      prosodyPrefs?.subPanel || defaultReadAloudProsodySubpanel,
      verbosityPrefs?.main || defaultReadAloudVerbosityMain,
      verbosityPrefs?.subPanel || defaultReadAloudVerbositySubpanel
    ].flat() as string[];

    return groupSettings.includes(key);
  }, [voicePrefs?.main, voicePrefs?.subPanel, highlightPrefs?.main, highlightPrefs?.subPanel, prosodyPrefs?.main, prosodyPrefs?.subPanel, verbosityPrefs?.main, verbosityPrefs?.subPanel]);

  const renderSettings = useCallback(() => {
    switch (contains) {
      case ThReadAloudSettingsContainerKeys.voice:
        return <StatefulReadAloudVoiceGroupContainer />;

      case ThReadAloudSettingsContainerKeys.highlight:
        return <StatefulReadAloudHighlightGroupContainer />;

      case ThReadAloudSettingsContainerKeys.prosody:
        return <StatefulReadAloudProsodyGroupContainer />;

      case ThReadAloudSettingsContainerKeys.verbosity:
        return <StatefulReadAloudVerbosityGroupContainer />;

      case ThReadAloudSettingsContainerKeys.initial:
      default:
        return (
          <>
            { settingItems.length > 0 && settingsComponentsMap
              ? settingItems
                .filter((key) => !isGroupNested(key))
                .map((key) => {
                  const match = settingsComponentsMap[key];
                  if (!match) {
                    console.warn(`Action key "${ key }" not found in the plugin registry while present in preferences.`);
                    return null;
                  }
                  return <match.Comp key={ key } { ...match.props } />;
                })
              : <></>
            }
          </>
        );
    }
  }, [settingsComponentsMap, contains, settingItems, isGroupNested]);

  const getHeading = useCallback(() => {
    switch (contains) {
      case ThReadAloudSettingsContainerKeys.voice:
        return t("reader.playback.preferences.readAloud.voice.title");

      case ThReadAloudSettingsContainerKeys.highlight:
        return t("reader.playback.preferences.readAloud.highlight.title");

      case ThReadAloudSettingsContainerKeys.prosody:
        return t("reader.playback.preferences.readAloud.prosody.title");

      case ThReadAloudSettingsContainerKeys.verbosity:
        return t("reader.playback.preferences.readAloud.verbosity.title");

      case ThReadAloudSettingsContainerKeys.initial:
      default:
        return heading;
    }
  }, [contains, heading, t]);

  const getHeaderVariant = useCallback(() => {
    switch (contains) {
      case ThReadAloudSettingsContainerKeys.voice:
        return voicePrefs?.header || ThSheetHeaderVariant.close;

      case ThReadAloudSettingsContainerKeys.highlight:
        return highlightPrefs?.header || ThSheetHeaderVariant.close;

      case ThReadAloudSettingsContainerKeys.prosody:
        return prosodyPrefs?.header || ThSheetHeaderVariant.close;

      case ThReadAloudSettingsContainerKeys.verbosity:
        return verbosityPrefs?.header || ThSheetHeaderVariant.close;

      case ThReadAloudSettingsContainerKeys.initial:
      default:
        return ThSheetHeaderVariant.close;
    }
  }, [contains, voicePrefs?.header, highlightPrefs?.header, prosodyPrefs?.header, verbosityPrefs?.header]);

  useEffect(() => {
    if (!isOpen) setInitial();
  }, [isOpen, setInitial]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && contains !== ThReadAloudSettingsContainerKeys.initial) {
        dispatch(setReadAloudSettingsContainer(ThReadAloudSettingsContainerKeys.initial));
      }
    };

    document.addEventListener("keydown", handleEscape, true);

    return () => {
      document.removeEventListener("keydown", handleEscape, true);
    };
  }, [contains, dispatch]);

  return (
    <StatefulSheetWrapper
      sheetType={ docking.sheetType }
      sheetProps={ {
        id: ThReadAloudActionKeys.settings,
        triggerRef,
        heading: getHeading(),
        headerVariant: getHeaderVariant(),
        className: settingsStyles.wrapper,
        placement,
        isOpen,
        onOpenChange: setOpen,
        onClosePress: contains === ThReadAloudSettingsContainerKeys.initial ? () => setOpen(false) : setInitial,
        docker: docking.getDocker(),
        resetFocus: contains,
        scrollTopOnFocus: true,
        dismissEscapeKeyClose: contains !== ThReadAloudSettingsContainerKeys.initial,
        uniformPanelHeight
      } }
    >
      { renderSettings() }
    </StatefulSheetWrapper>
  );
};

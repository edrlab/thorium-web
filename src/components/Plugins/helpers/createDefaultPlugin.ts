import { ThPlugin } from "../PluginRegistry";
import { ThActionsKeys, ThReadAloudActionKeys, ThReadAloudKeys, ThSettingsKeys } from "@/preferences/models";

import { StatefulFullscreenTrigger } from "../../Actions/Fullscreen/StatefulFullscreenTrigger";
import { StatefulJumpToPositionTrigger } from "../../Actions/JumpToPosition/StatefulJumpToPositionTrigger";
import { StatefulJumpToPositionContainer } from "../../Actions/JumpToPosition/StatefulJumpToPositionContainer";
import { StatefulSettingsTrigger } from "../../Actions/Settings/StatefulSettingsTrigger";
import { StatefulVisualSettingsContainer } from "../../Actions/Settings/StatefulVisualSettingsContainer";
import { StatefulTocTrigger } from "../../Actions/Toc/StatefulTocTrigger";
import { StatefulTocContainer } from "../../Actions/Toc/StatefulTocContainer";
import { StatefulReadAloudTrigger } from "../../ReadAloud/StatefulReadAloudTrigger";
import { StatefulReadAloudContainer } from "../../ReadAloud/StatefulReadAloudContainer";
import { StatefulReadAloudVolumeTrigger } from "../../ReadAloud/actions/Volume/StatefulReadAloudVolumeTrigger";
import { StatefulReadAloudVolumeContainer } from "../../ReadAloud/actions/Volume/StatefulReadAloudVolumeContainer";
import { StatefulReadAloudRateTrigger } from "../../ReadAloud/actions/Rate/StatefulReadAloudRateTrigger";
import { StatefulReadAloudRateContainer } from "../../ReadAloud/actions/Rate/StatefulReadAloudRateContainer";
import { StatefulReadAloudSleepTimerTrigger } from "../../ReadAloud/actions/SleepTimer/StatefulReadAloudSleepTimerTrigger";
import { StatefulReadAloudSleepTimerContainer } from "../../ReadAloud/actions/SleepTimer/StatefulReadAloudSleepTimerContainer";
import { StatefulReadAloudSettingsTrigger } from "../../ReadAloud/actions/Settings/StatefulReadAloudSettingsTrigger";
import { StatefulReadAloudSettingsContainer } from "../../ReadAloud/actions/Settings/StatefulReadAloudSettingsContainer";
import { StatefulReadAloudReattachTrigger } from "../../ReadAloud/actions/Reattach/StatefulReadAloudReattachTrigger";
import { StatefulReadAloudTocTrigger } from "../../ReadAloud/actions/Toc/StatefulReadAloudTocTrigger";
import { StatefulReadAloudRemotePlaybackTrigger } from "../../ReadAloud/actions/RemotePlayback/StatefulReadAloudRemotePlaybackTrigger";
import { StatefulReadAloudTocContainer } from "../../ReadAloud/actions/Toc/StatefulReadAloudTocContainer";

import { StatefulColumns } from "../../Epub/Settings/StatefulColumns";
import { StatefulDivinaQuality } from "../../Divina/Settings/StatefulDivinaQuality";
import { StatefulDivinaSpreads } from "../../Divina/Settings/StatefulDivinaSpreads";
import { StatefulDivinaStripWidth } from "../../Divina/Settings/StatefulDivinaStripWidth";
import { StatefulFontFamily } from "../../Settings/Text/StatefulFontFamily";
import { UnstableStatefulFontWeight } from "../../Settings/Text/StatefulFontWeight";
import { StatefulHyphens } from "../../Settings/Text/StatefulHyphens";
import { StatefulLayout } from "../../Settings/StatefulLayout";
import { StatefulLetterSpacing } from "../../Settings/Spacing/StatefulLetterSpacing";
import { StatefulLineHeight } from "../../Settings/Spacing/StatefulLineHeight";
import { StatefulParagraphIndent } from "../../Settings/Spacing/StatefulParagraphIndent";
import { StatefulParagraphSpacing } from "../../Settings/Spacing/StatefulParagraphSpacing";
import { StatefulPublisherStyles } from "../../Settings/StatefulPublisherStyles";
import { StatefulSpacingGroup } from "../../Settings/Spacing/StatefulSpacingGroup";
import { StatefulSpacingPresets } from "../../Settings/Spacing/StatefulSpacingPresets";
import { StatefulTextAlign } from "../../Settings/Text/StatefulTextAlign";
import { StatefulTextGroup } from "../../Settings/Text/StatefulTextGroup";
import { StatefulTextNormalize } from "../../Settings/Text/StatefulTextNormalize";
import { StatefulLigatures } from "../../Settings/Text/StatefulLigatures";
import { StatefulNoRuby } from "../../Settings/Text/StatefulNoRuby";
import { StatefulTheme } from "../../Settings/StatefulTheme";
import { StatefulWordSpacing } from "../../Settings/Spacing/StatefulWordSpacing";
import { StatefulZoom } from "../../Settings/StatefulZoom";
import { StatefulReadAloudVoice } from "../../ReadAloud/Settings/Voice/StatefulReadAloudVoice";
import { StatefulReadAloudVoiceGroup } from "../../ReadAloud/Settings/Voice/StatefulReadAloudVoiceGroup";
import { StatefulReadAloudRate } from "../../ReadAloud/Settings/Prosody/StatefulReadAloudRate";
import { StatefulReadAloudPitch } from "../../ReadAloud/Settings/Voice/StatefulReadAloudPitch";
import { StatefulReadAloudVolume } from "../../ReadAloud/Settings/Voice/StatefulReadAloudVolume";
import { StatefulReadAloudPauseDuration } from "../../ReadAloud/Settings/Prosody/StatefulReadAloudPauseDuration";
import { StatefulReadAloudUtteranceStyle } from "../../ReadAloud/Settings/Highlight/StatefulReadAloudUtteranceStyle";
import { StatefulReadAloudWordStyle } from "../../ReadAloud/Settings/Highlight/StatefulReadAloudWordStyle";
import { StatefulReadAloudKeepCentered } from "../../ReadAloud/Settings/Highlight/StatefulReadAloudKeepCentered";
import { StatefulReadAloudHighlightGroup } from "../../ReadAloud/Settings/Highlight/StatefulReadAloudHighlightGroup";
import { StatefulReadAloudHighlightPresets } from "../../ReadAloud/Settings/Highlight/StatefulReadAloudHighlightPresets";
import { StatefulReadAloudAutoPause } from "../../ReadAloud/Settings/Prosody/StatefulReadAloudAutoPause";
import { StatefulReadAloudPreviousStep } from "../../ReadAloud/Settings/Navigation/StatefulReadAloudPreviousStep";
import { StatefulReadAloudNextStep } from "../../ReadAloud/Settings/Navigation/StatefulReadAloudNextStep";
import { StatefulReadAloudStep } from "../../ReadAloud/Settings/Navigation/StatefulReadAloudStep";
import { StatefulReadAloudAutoPlay } from "../../ReadAloud/Settings/Prosody/StatefulReadAloudAutoPlay";
import { StatefulReadAloudProsodyGroup } from "../../ReadAloud/Settings/Prosody/StatefulReadAloudProsodyGroup";
import { StatefulReadAloudProsodyPresets } from "../../ReadAloud/Settings/Prosody/StatefulReadAloudProsodyPresets";
import { StatefulReadAloudVerbosity } from "../../ReadAloud/Settings/Verbosity/StatefulReadAloudVerbosity";
import { StatefulReadAloudVerbosityGroup } from "../../ReadAloud/Settings/Verbosity/StatefulReadAloudVerbosityGroup";
import { StatefulReadAloudAdditionalVoices } from "../../ReadAloud/Settings/Voice/StatefulReadAloudAdditionalVoices";
import { StatefulReadAloudLanguage } from "../../ReadAloud/Settings/Voice/StatefulReadAloudLanguage";
import { StatefulReadAloudLanguageOverride } from "../../ReadAloud/Settings/Voice/StatefulReadAloudLanguageOverride";
import { StatefulReadAloudNotes } from "../../ReadAloud/Settings/Verbosity/StatefulReadAloudNotes";
import { StatefulReadAloudPageBreaks } from "../../ReadAloud/Settings/Verbosity/StatefulReadAloudPageBreaks";
import { StatefulReadAloudAbbreviations } from "../../ReadAloud/Settings/Verbosity/StatefulReadAloudAbbreviations";
import { StatefulReadAloudBibliography } from "../../ReadAloud/Settings/Verbosity/StatefulReadAloudBibliography";
import { StatefulReadAloudGlossary } from "../../ReadAloud/Settings/Verbosity/StatefulReadAloudGlossary";

export const createDefaultPlugin = (): ThPlugin => {
  return {
    id: "core",
    name: "Core Components",
    description: "Default components for Thorium Web Epub StatefulReader",
    version: "1.8.1",
    components: {
      actions: {
        [ThActionsKeys.fullscreen]: {
          Trigger: StatefulFullscreenTrigger
        },
        [ThActionsKeys.jumpToPosition]: {
          Trigger: StatefulJumpToPositionTrigger,
          Target: StatefulJumpToPositionContainer
        },
        [ThActionsKeys.settings]: {
          Trigger: StatefulSettingsTrigger,
          Target: StatefulVisualSettingsContainer
        },
        [ThActionsKeys.toc]: {
          Trigger: StatefulTocTrigger,
          Target: StatefulTocContainer
        },
        [ThActionsKeys.readAloud]: {
          Trigger: StatefulReadAloudTrigger,
          Target: StatefulReadAloudContainer
        }
      },
      readAloudActions: {
        [ThReadAloudActionKeys.volume]: {
          Trigger: StatefulReadAloudVolumeTrigger,
          Target: StatefulReadAloudVolumeContainer
        },
        [ThReadAloudActionKeys.rate]: {
          Trigger: StatefulReadAloudRateTrigger,
          Target: StatefulReadAloudRateContainer
        },
        [ThReadAloudActionKeys.sleepTimer]: {
          Trigger: StatefulReadAloudSleepTimerTrigger,
          Target: StatefulReadAloudSleepTimerContainer
        },
        [ThReadAloudActionKeys.settings]: {
          Trigger: StatefulReadAloudSettingsTrigger,
          Target: StatefulReadAloudSettingsContainer
        },
        [ThReadAloudActionKeys.reattach]: {
          Trigger: StatefulReadAloudReattachTrigger
        },
        [ThReadAloudActionKeys.remotePlayback]: {
          Trigger: StatefulReadAloudRemotePlaybackTrigger
        },
        [ThReadAloudActionKeys.toc]: {
          Trigger: StatefulReadAloudTocTrigger,
          Target: StatefulReadAloudTocContainer
        }
      },
      settings: {
        [ThSettingsKeys.columns]: {
          Comp: StatefulColumns
        },
        [ThSettingsKeys.divinaQuality]: {
          Comp: StatefulDivinaQuality
        },
        [ThSettingsKeys.divinaSpreads]: {
          Comp: StatefulDivinaSpreads
        },
        [ThSettingsKeys.divinaStripWidth]: {
          Comp: StatefulDivinaStripWidth
        },
        [ThSettingsKeys.fontFamily]: {
          Comp: StatefulFontFamily,
          type: "text"
        },
        [ThSettingsKeys.fontWeight]: {
          Comp: UnstableStatefulFontWeight,
          type: "text"
        },
        [ThSettingsKeys.hyphens]: {
          Comp: StatefulHyphens,
          type: "text"
        },
        [ThSettingsKeys.layout]: {
          Comp: StatefulLayout
        },
        [ThSettingsKeys.letterSpacing]: {
          Comp: StatefulLetterSpacing,
          type: "spacing"
        },
        [ThSettingsKeys.lineHeight]: {
          Comp: StatefulLineHeight,
          type: "spacing"
        },
        [ThSettingsKeys.paragraphIndent]: {
          Comp: StatefulParagraphIndent,
          type: "spacing"
        },
        [ThSettingsKeys.paragraphSpacing]: {
          Comp: StatefulParagraphSpacing,
          type: "spacing"
        },
        [ThSettingsKeys.publisherStyles]: {
          Comp: StatefulPublisherStyles,
          type: "spacing"
        },
        [ThSettingsKeys.spacingGroup]: {
          Comp: StatefulSpacingGroup,
        },
        [ThSettingsKeys.spacingPresets]: {
          Comp: StatefulSpacingPresets,
          type: "spacing"
        },
        [ThSettingsKeys.textAlign]: {
          Comp: StatefulTextAlign,
          type: "text"
        },
        [ThSettingsKeys.textGroup]: {
          Comp: StatefulTextGroup
        },
        [ThSettingsKeys.textNormalize]: {
          Comp: StatefulTextNormalize,
          type: "text"
        },
        [ThSettingsKeys.ligatures]: {
          Comp: StatefulLigatures,
          type: "text"
        },
        [ThSettingsKeys.noRuby]: {
          Comp: StatefulNoRuby,
          type: "text"
        },
        [ThSettingsKeys.theme]: {
          Comp: StatefulTheme
        },
        [ThSettingsKeys.wordSpacing]: {
          Comp: StatefulWordSpacing,
          type: "spacing"
        },
        [ThSettingsKeys.zoom]: {
          Comp: StatefulZoom
        },
        [ThReadAloudKeys.voiceGroup]: {
          Comp: StatefulReadAloudVoiceGroup
        },
        [ThReadAloudKeys.voice]: {
          Comp: StatefulReadAloudVoice,
          type: "readAloudVoice"
        },
        [ThReadAloudKeys.rate]: {
          Comp: StatefulReadAloudRate,
          type: "readAloudProsody"
        },
        [ThReadAloudKeys.pitch]: {
          Comp: StatefulReadAloudPitch,
          type: "readAloudVoice"
        },
        [ThReadAloudKeys.volume]: {
          Comp: StatefulReadAloudVolume,
          type: "readAloudVoice"
        },
        [ThReadAloudKeys.pauseDuration]: {
          Comp: StatefulReadAloudPauseDuration,
          type: "readAloudProsody"
        },
        [ThReadAloudKeys.highlightGroup]: {
          Comp: StatefulReadAloudHighlightGroup
        },
        [ThReadAloudKeys.highlightPresets]: {
          Comp: StatefulReadAloudHighlightPresets,
          type: "readAloudHighlight"
        },
        [ThReadAloudKeys.utteranceStyle]: {
          Comp: StatefulReadAloudUtteranceStyle,
          type: "readAloudHighlight"
        },
        [ThReadAloudKeys.wordStyle]: {
          Comp: StatefulReadAloudWordStyle,
          type: "readAloudHighlight"
        },
        [ThReadAloudKeys.keepCentered]: {
          Comp: StatefulReadAloudKeepCentered,
          type: "readAloudHighlight"
        },
        [ThReadAloudKeys.autoPause]: {
          Comp: StatefulReadAloudAutoPause,
          type: "readAloudProsody"
        },
        [ThReadAloudKeys.autoPlay]: {
          Comp: StatefulReadAloudAutoPlay
        },
        [ThReadAloudKeys.step]: {
          Comp: StatefulReadAloudStep
        },
        [ThReadAloudKeys.previousStep]: {
          Comp: StatefulReadAloudPreviousStep
        },
        [ThReadAloudKeys.nextStep]: {
          Comp: StatefulReadAloudNextStep
        },
        [ThReadAloudKeys.prosodyGroup]: {
          Comp: StatefulReadAloudProsodyGroup
        },
        [ThReadAloudKeys.prosodyPresets]: {
          Comp: StatefulReadAloudProsodyPresets,
          type: "readAloudProsody"
        },
        [ThReadAloudKeys.verbosityGroup]: {
          Comp: StatefulReadAloudVerbosityGroup
        },
        [ThReadAloudKeys.verbosity]: {
          Comp: StatefulReadAloudVerbosity,
          type: "readAloudVerbosity"
        },
        [ThReadAloudKeys.language]: {
          Comp: StatefulReadAloudLanguage,
          type: "readAloudVoice"
        },
        [ThReadAloudKeys.languageOverride]: {
          Comp: StatefulReadAloudLanguageOverride,
          type: "readAloudVoice"
        },
        [ThReadAloudKeys.additionalVoices]: {
          Comp: StatefulReadAloudAdditionalVoices,
          type: "readAloudVoice"
        },
        [ThReadAloudKeys.notes]: {
          Comp: StatefulReadAloudNotes,
          type: "readAloudVerbosity"
        },
        [ThReadAloudKeys.pageBreaks]: {
          Comp: StatefulReadAloudPageBreaks,
          type: "readAloudVerbosity"
        },
        [ThReadAloudKeys.abbreviations]: {
          Comp: StatefulReadAloudAbbreviations,
          type: "readAloudVerbosity"
        },
        [ThReadAloudKeys.bibliography]: {
          Comp: StatefulReadAloudBibliography,
          type: "readAloudVerbosity"
        },
        [ThReadAloudKeys.glossary]: {
          Comp: StatefulReadAloudGlossary,
          type: "readAloudVerbosity"
        }
      }
    }
  };
};
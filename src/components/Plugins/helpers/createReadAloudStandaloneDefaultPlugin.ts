import { ThPlugin } from "../PluginRegistry";
import { ThReadAloudActionKeys } from "@/preferences/models";

import { createDefaultPlugin } from "./createDefaultPlugin";

import { StatefulReadAloudSettingsTrigger } from "../../ReadAloud/actions/Settings/StatefulReadAloudSettingsTrigger";
import { StatefulReadAloudStandaloneSettingsContainer } from "../../ReadAloud/actions/Settings/StatefulReadAloudStandaloneSettingsContainer";

// Like the audio player's, the header holds the settings, with the reader's read aloud actions and settings
export const createReadAloudStandaloneDefaultPlugin = (): ThPlugin => {
  const { components } = createDefaultPlugin();

  return {
    id: "read-aloud-standalone-core",
    name: "Read Aloud Standalone Core Components",
    description: "Default components for Thorium Web StatefulReadAloudStandalone",
    version: "1.8.1",
    components: {
      actions: {
        [ThReadAloudActionKeys.settings]: {
          Trigger: StatefulReadAloudSettingsTrigger,
          Target: StatefulReadAloudStandaloneSettingsContainer
        }
      },
      readAloudActions: components.readAloudActions,
      settings: components.settings
    }
  };
};

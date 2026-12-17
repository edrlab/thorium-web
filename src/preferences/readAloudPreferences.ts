import {
  ThActionsTokens,
  ThAudioActionsTokens,
  ThNavigationAffordance,
  ThReadAloudHighlightPresetKeys,
  ThReadAloudProgressBarVariant,
  ThReadAloudProsodyPresetKeys,
  ThReadAloudStandaloneComponent,
  ThSettingsGroupPref,
  ThSettingsRangePrefRequired
} from "./models";
import { ThCollapsibility } from "@/core/Components/Actions/hooks/useCollapsibility";
import {
  ActionKey,
  CustomizableKeys,
  DefaultKeys,
  ReadAloudActionKey,
  ReadAloudHighlightSettingsKey,
  ReadAloudProsodySettingsKey,
  ReadAloudSettingsKey,
  ReadAloudVerbositySettingsKey,
  ReadAloudVoiceSettingsKey,
  ThReadAloudHighlightPreset,
  ThReadAloudHighlightPresets,
  ThReadAloudHighlightTheme,
  ThReadAloudHighlightThemes,
  ThReadAloudProsodyPreset,
  ThReadAloudProsodyPresets,
  ThReadAloudSettingsKeyTypes
} from "./preferences";
import { validateObjectKeys, validateRangePresets } from "./helpers";

export interface ThReadAloudPref<K extends CustomizableKeys = DefaultKeys> {
  generateFromMarkup: boolean;
  readFromPointer: boolean;
  detachable: boolean;
  startInViewport: boolean;
  keepAwake: boolean;
  actions: {
    miniPlayer: {
      displayOrder: Array<ReadAloudActionKey<K>>;
      collapse: ThCollapsibility;
    };
    expanded: {
      displayOrder: Array<ReadAloudActionKey<K>>;
    };
    keys: Record<ReadAloudActionKey<K>, ThAudioActionsTokens | ThActionsTokens>;
  };
  standalone: {
    actions: {
      primary: {
        displayOrder: Array<ReadAloudActionKey<K>>;
      };
      secondary: {
        displayOrder: Array<ActionKey<K> | ReadAloudActionKey<K>>;
        collapse: ThCollapsibility;
        keys: Record<string, ThActionsTokens>;
      };
    };
    theming: {
      layout: {
        compact: {
          /** Ordered list of standalone components in the single-column layout. */
          order: Array<ThReadAloudStandaloneComponent>;
        };
        expanded: {
          /** Components in the inline-start column of the two-column layout. */
          start: Array<ThReadAloudStandaloneComponent>;
          /** Components in the inline-end column of the two-column layout. */
          end: Array<ThReadAloudStandaloneComponent>;
        };
        progressBar: {
          variant: ThReadAloudProgressBarVariant;
        };
      };
    };
  };
  affordances: {
    previous: ThNavigationAffordance;
    next: ThNavigationAffordance;
  };
  settings: {
    order: Array<ReadAloudSettingsKey<K>>;
    keys: ThReadAloudSettingsKeyTypes<K>;
    voice: ThSettingsGroupPref<ReadAloudVoiceSettingsKey<K>>;
    highlight: ThSettingsGroupPref<ReadAloudHighlightSettingsKey<K>> & { presets?: ThReadAloudHighlightPresets<K>; themes?: ThReadAloudHighlightThemes<K> };
    prosody: ThSettingsGroupPref<ReadAloudProsodySettingsKey<K>> & { presets?: ThReadAloudProsodyPresets<K> };
    verbosity: ThSettingsGroupPref<ReadAloudVerbositySettingsKey<K>>;
  };
}

/**
 * Creates a new read aloud preferences object with the provided parameters
 * @param params The read aloud preferences object to create
 * @returns A new read aloud preferences object
 */
export const createReadAloudPreferences = <K extends CustomizableKeys = {}>(
  params: ThReadAloudPref<K>
): ThReadAloudPref<K> => {
  // Validate actions
  if (params.actions?.keys) {
    validateObjectKeys<ReadAloudActionKey<K>, ThAudioActionsTokens | ThActionsTokens>(
      [
        params.actions.miniPlayer.displayOrder,
        params.actions.expanded.displayOrder,
        params.standalone.actions.primary.displayOrder
      ],
      params.actions.keys as Record<string, ThAudioActionsTokens | ThActionsTokens>,
      "actions"
    );
  }

  // Validate standalone secondary action keys
  if (params.standalone?.actions?.secondary) {
    validateObjectKeys<string, ThActionsTokens>(
      [params.standalone.actions.secondary.displayOrder as string[]],
      params.standalone.actions.secondary.keys,
      "standalone.actions.secondary"
    );
  }

  // Validate highlight themes
  if (params.settings?.highlight?.themes) {
    const highlightThemes = params.settings.highlight.themes;
    validateObjectKeys<string, ThReadAloudHighlightTheme<K>>(
      [[highlightThemes.default]],
      highlightThemes.keys,
      "settings.highlight.themes"
    );
  }

  // Validate highlight presets
  if (params.settings?.highlight?.presets) {
    validateObjectKeys<ThReadAloudHighlightPresetKeys, ThReadAloudHighlightPreset>(
      [params.settings.highlight.presets.order],
      params.settings.highlight.presets.keys as Record<string, ThReadAloudHighlightPreset>,
      "settings.highlight.presets",
      ["authored", "none", "custom"]
    );
  }

  // Validate prosody presets
  if (params.settings?.prosody?.presets) {
    validateObjectKeys<ThReadAloudProsodyPresetKeys, ThReadAloudProsodyPreset>(
      [params.settings.prosody.presets.order],
      params.settings.prosody.presets.keys as Record<string, ThReadAloudProsodyPreset>,
      "settings.prosody.presets",
      ["default", "custom"]
    );
  }

  // Validate range presets in settings keys
  Object.entries(params.settings?.keys ?? {}).forEach(([key, pref]) => {
    if (pref && typeof pref === "object" && "variant" in pref && "range" in pref) {
      validateRangePresets(pref as ThSettingsRangePrefRequired, `settings.keys.${ key }`);
    }
  });

  return params;
};

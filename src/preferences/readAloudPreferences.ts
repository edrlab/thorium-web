import { GndRole, Interruption, VerbosityPreset } from "@readium/navigator";

import {
  ThActionsTokens,
  ThAudioActionsTokens,
  ThAudioPublicationMetadataComponent,
  ThNavigationAffordance,
  ThPublicationMetadataOrder,
  ThReadAloudHighlightPresetKeys,
  ThReadAloudKeys,
  ThReadAloudProgressBarVariant,
  ThReadAloudProsodyPresetKeys,
  ThReadAloudStandaloneComponent,
  ThSettingsGroupPref,
  ThSettingsKeys,
  ThSettingsRangePrefRequired,
  ThThemeKeys
} from "./models";
import { ThCollapsibility } from "@/core/Components/Actions/hooks/useCollapsibility";
import { ThemeTokens } from "./hooks/useTheming";
import {
  CustomizableKeys,
  DefaultKeys,
  ActionKey,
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

export interface ThReadAloudStandaloneVerbosity {
  reflow: Exclude<VerbosityPreset, "custom">;
  fxl: Exclude<VerbosityPreset, "custom">;
}

export type ThReadAloudStandaloneInterruptions = Record<Extract<GndRole, "noteref" | "pagebreak" | "abbreviation" | "glossref" | "biblioref">, Interruption>;

export type ThReadAloudStandaloneThemeKeys = ThThemeKeys.light | ThThemeKeys.dark;

// As the audio player's: light and dark, plus custom themes, not the reader's other built-in ones
export type ThReadAloudStandaloneThemeKey<K extends CustomizableKeys = {}> =
  K extends { theme: infer T }
    ? T extends string
      ? ThReadAloudStandaloneThemeKeys | Exclude<T, ThThemeKeys>
      : ThReadAloudStandaloneThemeKeys
    : ThReadAloudStandaloneThemeKeys;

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
    /** What is read, set by the player as there is no verbosity setting: nothing is shown to refer to. */
    verbosity: ThReadAloudStandaloneVerbosity;
    /** How notes, page breaks, abbreviations, glossary and bibliography references are read, set by the player as for verbosity. */
    interruptions: ThReadAloudStandaloneInterruptions;
    /** As the audio player's: media actions (primary) and header actions (secondary), with their own keys. */
    actions: {
      primary: {
        displayOrder: Array<ReadAloudActionKey<K>>;
        keys: Record<string, ThAudioActionsTokens>;
      };
      secondary: {
        displayOrder: Array<ActionKey<K> | ReadAloudActionKey<K>>;
        collapse: ThCollapsibility;
        keys: Record<string, ThActionsTokens>;
      };
    };
    settings: {
      /** The standalone settings, the theme first as in the audio player. */
      order: Array<ReadAloudSettingsKey<K> | ThSettingsKeys.theme>;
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
      themes: {
        readAloudStandaloneOrder: Array<ThReadAloudStandaloneThemeKey<K> | "auto">;
        systemThemes?: {
          light: ThReadAloudStandaloneThemeKey<K>;
          dark: ThReadAloudStandaloneThemeKey<K>;
        };
        keys: Record<Exclude<ThReadAloudStandaloneThemeKey<K>, "auto"> & string, ThemeTokens>;
      };
    };
  };
  publicationMetadata: {
    order: ThPublicationMetadataOrder;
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
        params.actions.expanded.displayOrder
      ],
      params.actions.keys as Record<string, ThAudioActionsTokens | ThActionsTokens>,
      "actions"
    );
  }

  // Validate standalone actions keys, apart as the audio player's
  if (params.standalone?.actions?.primary) {
    validateObjectKeys<string, ThAudioActionsTokens>(
      [params.standalone.actions.primary.displayOrder as string[]],
      params.standalone.actions.primary.keys,
      "standalone.actions.primary"
    );
  }

  if (params.standalone?.actions?.secondary) {
    validateObjectKeys<string, ThActionsTokens>(
      [params.standalone.actions.secondary.displayOrder as string[]],
      params.standalone.actions.secondary.keys,
      "standalone.actions.secondary"
    );
  }

  // Validate standalone theme keys
  if (params.standalone?.theming?.themes) {
    validateObjectKeys<ThReadAloudStandaloneThemeKey<K> | "auto", ThemeTokens>(
      [params.standalone.theming.themes.readAloudStandaloneOrder as Array<ThReadAloudStandaloneThemeKey<K> | "auto">],
      params.standalone.theming.themes.keys as Record<string, ThemeTokens>,
      "standalone.theming.themes",
      "auto"
    );
  }

  // Validate publicationMetadata order - ensure only one title variant
  if (params.publicationMetadata?.order) {
    const order = params.publicationMetadata.order;
    const titleVariants: ThAudioPublicationMetadataComponent[] = [
      ThAudioPublicationMetadataComponent.title,
      ThAudioPublicationMetadataComponent.titleWithSubtitle,
      ThAudioPublicationMetadataComponent.subtitleWithTitle
    ];

    const titleVariantsInOrder = order.filter((c: ThAudioPublicationMetadataComponent) => titleVariants.includes(c));
    if (titleVariantsInOrder.length > 1) {
      console.warn(
        `publicationMetadata.order contains multiple title variants [${ titleVariantsInOrder.join(", ") }]. Using first one only.`
      );
      const firstTitleIndex = order.findIndex((c: ThAudioPublicationMetadataComponent) => titleVariants.includes(c));
      params.publicationMetadata.order = order.filter((component: ThAudioPublicationMetadataComponent, index: number) => {
        if (component === ThAudioPublicationMetadataComponent.authors) return true;
        return index === firstTitleIndex;
      }) as ThPublicationMetadataOrder;
    }
  }

  // Validate step mutual exclusivity
  [
    { path: "settings.order", order: params.settings?.order },
    { path: "standalone.settings.order", order: params.standalone?.settings?.order }
  ].forEach(({ path, order }) => {
    if (!order) return;
    const keys = order as string[];
    const hasStep = keys.includes(ThReadAloudKeys.step);
    const hasSplitSteps = keys.includes(ThReadAloudKeys.previousStep) || keys.includes(ThReadAloudKeys.nextStep);
    if (hasStep && hasSplitSteps) {
      console.warn(
        `${ path } contains both "${ ThReadAloudKeys.step }" and split step keys. Use one or the other.`
      );
    }
  });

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

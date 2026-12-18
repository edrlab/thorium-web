"use client";

import { useCallback, useMemo } from "react";

import { BuiltinDecorationStyle, DecorationStyleType, ReadAloudDecorationStyle } from "@readium/navigator";
import { ThReadAloudHighlightPreset, ThReadAloudHighlightThemes } from "@/preferences/preferences";
import {
  ThReadAloudHighlightKeys,
  ThReadAloudHighlightPresetKeys,
  ThReadAloudKeys,
  ThThemeKeys,
  ThReadAloudHighlightColors,
  ThReadAloudHighlightWordColors,
  defaultReadAloudHighlightPresets,
  defaultReadAloudHighlightThemes
} from "@/preferences/models";
import { ThColorScheme } from "@/core/Hooks/useColorScheme";
import { getPreferenceKey } from "../../../../Settings/helpers/settingsKeyMapping";

import { usePreferences } from "@/preferences/hooks/usePreferences";
import { useReadAloudPreferences } from "@/preferences/hooks/useReadAloudPreferences";
import { useReadAloudNavigator } from "@/core/Hooks/ReadAloud/useReadAloudNavigator";
import { useReadAloudMediaOverlay } from "../../../Hooks/useReadAloudMediaOverlay";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  HighlightStateKey,
  setReadAloudClassNames,
  setReadAloudHighlightEffective,
  setReadAloudHighlightPreset,
  setReadAloudUtteranceStyle,
  setReadAloudWordStyle
} from "@/lib/readAloudSettingsReducer";

type HighlightStyles = Partial<Record<HighlightStateKey, ReadAloudDecorationStyle>>;

type EffectiveStyles = Record<HighlightStateKey, ReadAloudDecorationStyle | null>;

type HighlightKind = "fill" | "line" | "text" | "mask";

const getHighlightKind = (style: ReadAloudDecorationStyle | null | undefined): HighlightKind | null => {
  if (!style) return null;
  switch (style.type ?? DecorationStyleType.Highlight) {
    case DecorationStyleType.Highlight:
    case DecorationStyleType.HighlightUnderline:
      return "fill";
    case DecorationStyleType.Underline:
    case DecorationStyleType.Outline:
    case DecorationStyleType.Strikethrough:
      return "line";
    case DecorationStyleType.TextColor:
      return "text";
    case DecorationStyleType.Mask:
      return "mask";
    default:
      return null;
  }
};

// A mask leaves the utterance itself untouched, so the word is on the page
const getWordSurface = (utterance: ReadAloudDecorationStyle | null | undefined): keyof ThReadAloudHighlightWordColors => {
  switch (getHighlightKind(utterance)) {
    case "fill":
      return "onFill";
    case "line":
      return "onLine";
    case "text":
      return "onText";
    default:
      return "onPage";
  }
};

// The word's underline would merge with the utterance's, so it is drawn thicker, in CSS pixels
const UNDERLINE_ON_UNDERLINE_THICKNESS = 3;

const isUnderlineOnUnderline = (
  word: ReadAloudDecorationStyle | null | undefined,
  utterance: ReadAloudDecorationStyle | null | undefined
): boolean => {
  return !!word && !!utterance
    && (word as BuiltinDecorationStyle).type === DecorationStyleType.Underline
    && (utterance as BuiltinDecorationStyle).type === DecorationStyleType.Underline;
};

type KeyedPresetKeys = Exclude<ThReadAloudHighlightPresetKeys, ThReadAloudHighlightPresetKeys.authored | ThReadAloudHighlightPresetKeys.none | ThReadAloudHighlightPresetKeys.custom>;

const isSameStyle = (a: ThReadAloudHighlightPreset[ThReadAloudHighlightKeys.utteranceStyle], b: ThReadAloudHighlightPreset[ThReadAloudHighlightKeys.utteranceStyle]) => {
  if (a === false || b === false) return a === b;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof typeof a>;
  return Array.from(keys).every((key) => a[key] === b[key]);
};

/**
 * Hook to apply highlight presets, and resolve styles against the reading theme
 * Styles without a tint take the highlight theme's color for the reading theme,
 * the word's depending on the utterance style it is drawn on.
 * Tints set in a preset or picked by the user are used as-is
 * The authored preset applies the media overlays' class names, in place of the stored preset's styles
 */
export const useHighlightPresets = () => {
  const { preferences } = usePreferences();
  const { preferences: readAloudPreferences } = useReadAloudPreferences();
  const { isLoaded, submitPreferences } = useReadAloudNavigator();

  const profile = useAppSelector(state => state.reader.profile);
  const isFXL = useAppSelector(state => state.publication.isFXL);
  const themeObject = useAppSelector(state => state.theming.theme);
  const colorScheme = useAppSelector(state => state.theming.colorScheme);
  const highlight = useAppSelector(state => state.readAloudSettings.highlight);
  const anyVoiceHasBoundaries = useAppSelector(state => state.readAloudPlayer.anyVoiceHasBoundaries);
  const mediaOverlay = useReadAloudMediaOverlay();

  const dispatch = useAppDispatch();

  const utteranceStylePrefKey = getPreferenceKey(ThReadAloudKeys.utteranceStyle, "readAloud");
  const wordStylePrefKey = getPreferenceKey(ThReadAloudKeys.wordStyle, "readAloud");
  const classNamesPrefKey = getPreferenceKey(ThReadAloudKeys.classNames, "readAloud");

  const highlightPrefs = readAloudPreferences.settings.highlight;
  const presets = highlightPrefs?.presets ?? defaultReadAloudHighlightPresets;
  const highlightThemes: ThReadAloudHighlightThemes = highlightPrefs?.themes ?? defaultReadAloudHighlightThemes;

  const preset = highlight?.preset ?? ThReadAloudHighlightPresetKeys.sentenceAndWord;

  // Unlike spacing, styles always start from a preset so that the highlight theme colors them
  const shouldApplyPresets = useMemo(() => {
    if (!readAloudPreferences.settings.order.includes(ThReadAloudKeys.highlightGroup)) return false;
    const groupKeys = [...(highlightPrefs?.main ?? []), ...(highlightPrefs?.subPanel ?? [])];
    return groupKeys.includes(ThReadAloudHighlightKeys.highlightPresets);
  }, [readAloudPreferences.settings.order, highlightPrefs]);

  const hasCustomizableStyles = useMemo(() => {
    const subPanel = highlightPrefs?.subPanel ?? [];
    return subPanel.includes(ThReadAloudHighlightKeys.utteranceStyle) || subPanel.includes(ThReadAloudHighlightKeys.wordStyle);
  }, [highlightPrefs]);

  // Presets that highlight nothing or match another one without the word, mapped to that one if any
  const wordPresetFallbacks = useMemo(() => {
    const fallbacks = new Map<ThReadAloudHighlightPresetKeys, ThReadAloudHighlightPresetKeys | null>();

    presets.order.forEach((key) => {
      const values = presets.keys[key as KeyedPresetKeys];
      if (!values || values[ThReadAloudHighlightKeys.wordStyle] === false) return;

      const utteranceStyle = values[ThReadAloudHighlightKeys.utteranceStyle];
      const match = presets.order.find((other) => {
        if (other === key || other === ThReadAloudHighlightPresetKeys.custom) return false;
        if (other === ThReadAloudHighlightPresetKeys.none) return utteranceStyle === false;
        const otherValues = presets.keys[other as KeyedPresetKeys];
        return !!otherValues
          && otherValues[ThReadAloudHighlightKeys.wordStyle] === false
          && isSameStyle(otherValues[ThReadAloudHighlightKeys.utteranceStyle], utteranceStyle);
      });

      if (match || utteranceStyle === false) {
        fallbacks.set(key, match ?? null);
      }
    });

    return fallbacks;
  }, [presets.order, presets.keys]);

  const requiresWordBoundaries = useCallback((key: ThReadAloudHighlightPresetKeys) => {
    return wordPresetFallbacks.has(key);
  }, [wordPresetFallbacks]);

  // Media overlays highlight their text ranges as words, whatever the voices
  const hidesWordPresets = anyVoiceHasBoundaries === false && !mediaOverlay.isActive;

  const presetKeys = useMemo(() => {
    return presets.order.filter((key) => {
      if (key === ThReadAloudHighlightPresetKeys.authored) return mediaOverlay.hasClassNames;
      if (key === ThReadAloudHighlightPresetKeys.custom) return hasCustomizableStyles;
      return !hidesWordPresets || !wordPresetFallbacks.has(key);
    });
  }, [presets.order, mediaOverlay.hasClassNames, hasCustomizableStyles, hidesWordPresets, wordPresetFallbacks]);

  // Speech ignores the class names, so the stored preset shows
  const isAuthored = mediaOverlay.classNames && mediaOverlay.isActive;

  // A hidden preset shows as the one it matches without the word
  const displayedPreset = isAuthored
    ? ThReadAloudHighlightPresetKeys.authored
    : hidesWordPresets && wordPresetFallbacks.has(preset)
      ? wordPresetFallbacks.get(preset) ?? null
      : preset;

  const requiresMediaOverlay = useCallback((key: ThReadAloudHighlightPresetKeys) => {
    return key === ThReadAloudHighlightPresetKeys.authored;
  }, []);

  // Turned off by any other preset or style, in the publications offering them only
  const classNamesOff = useMemo(() => {
    return mediaOverlay.hasClassNames ? { [classNamesPrefKey]: false } : {};
  }, [mediaOverlay.hasClassNames, classNamesPrefKey]);

  // Same resolution as the reader's theme, auto following the color scheme
  // Fixed-layout pages keep their own colors whatever the theme, like WebPub's
  const highlightColors = useMemo((): ThReadAloudHighlightColors | undefined => {
    const storedTheme = profile === "epub" && !isFXL ? themeObject.reflow : ThThemeKeys.light;
    const { systemThemes } = preferences.theming.themes;
    const resolvedTheme = storedTheme === "auto" && systemThemes
      ? (colorScheme === ThColorScheme.dark ? systemThemes.dark : systemThemes.light)
      : storedTheme;
    const highlightTheme = highlightThemes.keys[highlightThemes.default];
    return resolvedTheme && highlightTheme ? highlightTheme[resolvedTheme as keyof typeof highlightTheme] : undefined;
  }, [profile, isFXL, themeObject, colorScheme, preferences.theming.themes, highlightThemes]);

  // The word is resolved against the effective utterance it sits on
  const resolveStyle = useCallback((
    key: HighlightStateKey,
    style: ReadAloudDecorationStyle | undefined,
    utterance?: ReadAloudDecorationStyle | null
  ): ReadAloudDecorationStyle | null => {
    if (style === undefined) return null;
    if (style === false) return false;

    // Theme tints are picked for their background and user tints are used as-is
    const builtinStyle: BuiltinDecorationStyle = { ...(style as BuiltinDecorationStyle), enforceContrast: false };

    const withThickness = (resolved: BuiltinDecorationStyle): BuiltinDecorationStyle =>
      key === ThReadAloudHighlightKeys.wordStyle && isUnderlineOnUnderline(builtinStyle, utterance)
        ? { ...resolved, thickness: resolved.thickness ?? UNDERLINE_ON_UNDERLINE_THICKNESS }
        : resolved;

    if (builtinStyle.tint) return withThickness(builtinStyle);

    const kind = getHighlightKind(builtinStyle);
    if (!highlightColors || !kind) return withThickness(builtinStyle);

    const themeTint = key === ThReadAloudHighlightKeys.utteranceStyle
      ? highlightColors.utterance[kind]
      : kind === "mask" ? undefined : highlightColors.word[kind][getWordSurface(utterance)];

    return withThickness(themeTint ? { ...builtinStyle, tint: themeTint } : builtinStyle);
  }, [highlightColors]);

  const resolveStyles = useCallback((values: HighlightStyles): EffectiveStyles => {
    const utterance = resolveStyle(ThReadAloudHighlightKeys.utteranceStyle, values[ThReadAloudHighlightKeys.utteranceStyle]);
    const word = resolveStyle(ThReadAloudHighlightKeys.wordStyle, values[ThReadAloudHighlightKeys.wordStyle], utterance);

    return {
      [ThReadAloudHighlightKeys.utteranceStyle]: utterance,
      [ThReadAloudHighlightKeys.wordStyle]: word
    };
  }, [resolveStyle]);

  const getPresetValues = useCallback((presetKey: ThReadAloudHighlightPresetKeys): HighlightStyles => {
    if (presetKey === ThReadAloudHighlightPresetKeys.authored) {
      return {};
    }

    if (presetKey === ThReadAloudHighlightPresetKeys.custom) {
      return highlight?.custom ?? {};
    }

    if (presetKey === ThReadAloudHighlightPresetKeys.none) {
      return {
        [ThReadAloudHighlightKeys.utteranceStyle]: false,
        [ThReadAloudHighlightKeys.wordStyle]: false
      };
    }

    return presets.keys[presetKey] ?? {};
  }, [presets.keys, highlight?.custom]);

  // The style as stored, without the theme tint, for the advanced controls
  const getStoredStyle = useCallback((key: HighlightStateKey): ReadAloudDecorationStyle | undefined => {
    return getPresetValues(preset)[key];
  }, [getPresetValues, preset]);

  // The authored preset keeps the stored one, which speech still uses
  const applyPreset = useCallback(async (presetKey: ThReadAloudHighlightPresetKeys) => {
    if (presetKey === ThReadAloudHighlightPresetKeys.authored) {
      await submitPreferences({ [classNamesPrefKey]: true });
      dispatch(setReadAloudClassNames(true));
      return;
    }

    const values = getPresetValues(presetKey);
    const effective = resolveStyles(values);

    await submitPreferences({
      [utteranceStylePrefKey]: effective[ThReadAloudHighlightKeys.utteranceStyle],
      [wordStylePrefKey]: effective[ThReadAloudHighlightKeys.wordStyle],
      ...classNamesOff
    });
    dispatch(setReadAloudHighlightPreset({ preset: presetKey, values, effective }));
    if (mediaOverlay.hasClassNames) dispatch(setReadAloudClassNames(false));
  }, [getPresetValues, resolveStyles, submitPreferences, utteranceStylePrefKey, wordStylePrefKey, classNamesPrefKey, classNamesOff, mediaOverlay.hasClassNames, dispatch]);

  // Both styles are resolved again, as each one can depend on the other
  const setStyle = useCallback(async (key: HighlightStateKey, value: ReadAloudDecorationStyle) => {
    const baseline = getPresetValues(preset);
    const effective = resolveStyles({ ...baseline, [key]: value });

    await submitPreferences({
      [utteranceStylePrefKey]: effective[ThReadAloudHighlightKeys.utteranceStyle],
      [wordStylePrefKey]: effective[ThReadAloudHighlightKeys.wordStyle],
      ...classNamesOff
    });
    if (mediaOverlay.hasClassNames) dispatch(setReadAloudClassNames(false));

    // Stored even without presets, so that the styles can be resolved again
    const payload = { value, effective: effective[key], preset, baseline };
    if (key === ThReadAloudHighlightKeys.utteranceStyle) {
      dispatch(setReadAloudUtteranceStyle(payload));
    } else {
      dispatch(setReadAloudWordStyle(payload));
    }
    dispatch(setReadAloudHighlightEffective(effective));
  }, [getPresetValues, resolveStyles, submitPreferences, utteranceStylePrefKey, wordStylePrefKey, classNamesOff, mediaOverlay.hasClassNames, preset, dispatch]);

  // Recolors the current styles, keeping the colors the user picked, presets displayed or not
  const applyTheme = useCallback(async () => {
    if (!isLoaded) return;

    const effective = resolveStyles(getPresetValues(preset));

    await submitPreferences({
      [utteranceStylePrefKey]: effective[ThReadAloudHighlightKeys.utteranceStyle],
      [wordStylePrefKey]: effective[ThReadAloudHighlightKeys.wordStyle]
    });
    dispatch(setReadAloudHighlightEffective(effective));
  }, [isLoaded, getPresetValues, preset, resolveStyles, submitPreferences, utteranceStylePrefKey, wordStylePrefKey, dispatch]);

  return {
    preset,
    displayedPreset,
    presetKeys,
    requiresWordBoundaries,
    requiresMediaOverlay,
    shouldApplyPresets,
    getStoredStyle,
    applyPreset,
    setStyle,
    applyTheme
  };
};

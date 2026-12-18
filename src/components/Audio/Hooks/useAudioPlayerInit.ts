"use client";

import { useCallback, useEffect, useState, useRef } from "react";

import { Locator, Publication } from "@readium/shared";
import { AudioMediaElementSetup, AudioMseLoaderFactory, AudioNavigatorListeners, IAudioContentProtectionConfig, IKeyboardPeripheralsConfig } from "@readium/navigator";
import { ThAudioPreferences } from "@/preferences/audioPreferences";

import { AudioStatelessCache } from "./useAudioStatelessCache";
import { useAudioPreferencesConfig } from "./useAudioPreferencesConfig";
import { useAudioNavigator, AudioNavigatorLoadProps } from "@/core/Hooks/Audio/useAudioNavigator";

interface UseAudioPlayerInitProps {
  publication: Publication | null;
  initialPosition: Locator | null;
  listeners: AudioNavigatorListeners;
  preferences: ThAudioPreferences;
  cache: React.RefObject<AudioStatelessCache>;
  contentProtectionConfig?: IAudioContentProtectionConfig;
  keyboardPeripherals?: IKeyboardPeripheralsConfig;
  mediaElementSetup?: AudioMediaElementSetup;
  mseLoaderFactory?: AudioMseLoaderFactory;
  onNavigatorReady?: () => void;
  onNavigatorLoaded?: () => void;
  onCleanup?: () => void;
}

export const useAudioPlayerInit = ({
  publication,
  initialPosition,
  listeners,
  preferences,
  cache,
  contentProtectionConfig,
  keyboardPeripherals,
  mediaElementSetup,
  mseLoaderFactory,
  onNavigatorReady,
  onNavigatorLoaded,
  onCleanup,
}: UseAudioPlayerInitProps) => {
  const [navigatorReady, setNavigatorReady] = useState(false);

  const { audioPreferences, audioDefaults } = useAudioPreferencesConfig({
    settings: cache.current.settings,
    preferences,
    sleepOnFragmentEnd: cache.current.sleepTimerOnFragmentEnd,
    sleepOnTrackEnd: cache.current.sleepTimerOnTrackEnd,
  });

  const handleCleanup = useCallback(() => {
    onCleanup?.();
  }, [onCleanup]);

  const { AudioNavigatorLoad, AudioNavigatorDestroy } = useAudioNavigator();
  const isNavigatorLoadedAudio = useRef(false);

  useEffect(() => {
    // Only initialize once, never re-render
    if (!publication || isNavigatorLoadedAudio.current) return;

    // Initialize navigator for Audio

    const config: AudioNavigatorLoadProps = {
      publication,
      listeners,
      initialPosition: initialPosition ?? undefined,
      preferences: audioPreferences,
      defaults: audioDefaults,
      contentProtection: contentProtectionConfig,
      keyboardPeripherals,
      mediaElementSetup,
      mseLoaderFactory,
    };

    isNavigatorLoadedAudio.current = true;

    // Call onNavigatorReady outside of navigator load
    onNavigatorReady?.();

    // Pass onNavigatorLoaded as the callback to AudioNavigatorLoad
    AudioNavigatorLoad(config, () => {
      // Set navigatorReady to true only after navigator actually loads
      setNavigatorReady(true);
      onNavigatorLoaded?.();
    });

    return () => {
      if (isNavigatorLoadedAudio.current) {
        setNavigatorReady(false);
        AudioNavigatorDestroy(() => {
          isNavigatorLoadedAudio.current = false;
          handleCleanup();
        });
      }
    };
  }, []);

  return {
    navigatorReady,
  };
};

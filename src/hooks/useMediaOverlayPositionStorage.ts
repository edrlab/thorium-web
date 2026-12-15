"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Locator, LocatorLocations } from "@readium/shared";
import { MediaOverlays } from "@readium/navigator";
import { PositionStorage } from "@/components/Reader/StatefulReaderWrapper";
import { usePositionStorage } from "./usePositionStorage";

const audioLocatorOf = (mediaOverlays: MediaOverlays, index: number): Locator => {
  const link = mediaOverlays.audioFile(mediaOverlays.clips[index].audio);
  return new Locator({
    href: link.href,
    type: link.type ?? "audio/mpeg",
    locations: new LocatorLocations({ fragments: [`t=${ mediaOverlays.startOf(index) }`] })
  });
};

// Positions in the audio of media overlays are stored as the text of their clips, so reading and listening share them
export const useMediaOverlayPositionStorage = (
  mediaOverlays: MediaOverlays | undefined,
  key: string | null,
  customStorage?: PositionStorage
) => {
  const { getLocalData, setLocalData } = usePositionStorage(key, customStorage);
  const [start, setStart] = useState<{ locator?: Locator } | null>(null);
  const storedClip = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!mediaOverlays || start) return;
    let cancelled = false;
    const resolve = async () => {
      const stored = getLocalData();
      const text = stored ? Locator.deserialize(stored) : undefined;
      const index = text ? await mediaOverlays.clipFor(text) : undefined;
      if (cancelled) return;
      storedClip.current = index;
      setStart({ locator: index === undefined ? undefined : audioLocatorOf(mediaOverlays, index) });
    };
    resolve();
    return () => {
      cancelled = true;
    };
  }, [mediaOverlays, start, getLocalData]);

  const positionStorage = useMemo<PositionStorage | undefined>(() => {
    if (!mediaOverlays || !start) return customStorage;
    return {
      get: () => start.locator,
      set: async (locator: Locator) => {
        const index = await mediaOverlays.clipFor(locator);
        if (index === undefined || index === storedClip.current) return;
        const text = mediaOverlays.locatorOf(mediaOverlays.clips[index]);
        if (!text) return;
        storedClip.current = index;
        setLocalData(text);
      }
    };
  }, [mediaOverlays, start, customStorage, setLocalData]);

  return {
    ready: !mediaOverlays || !!start,
    positionStorage
  };
};

"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@readium/shared";
import {   
  Manifest, 
  Publication, 
  Fetcher, 
  HttpFetcher, 
  Layout, 
  ReadingProgression,
  Feature,
  Profile,
  getMediaOverlay,
  hasMediaOverlays
} from "@readium/shared";
import { useAppDispatch } from "@/lib/hooks";
import {
  setRTL,
  setFXL,
  setManifestScrolled,
  setScriptMode,
  setPositionsList,
  setHasDisplayTransformability,
  setHasMediaOverlays,
  setHasMediaOverlayActiveClass,
  resetPublication,
} from "@/lib/publicationReducer";
import { getScriptMode, MediaOverlays } from "@readium/navigator";
import { setReaderProfile, ReaderProfile } from "@/lib/readerReducer";
import { serializePositions, SerializedLocator } from "@/helpers/serializePositions";
import { ErrorHandler, ProcessedError } from "@/helpers/errorHandler";
import { ensureProfileActions } from "@/lib";

export interface UsePublicationOptions {
  url: string;
  onError?: (error: ProcessedError) => void;
  fetcher?: Fetcher;
  listen?: boolean;
}

export interface UsePublicationReturn {
  // Loading states
  isLoading: boolean;
  error: ProcessedError | null;

  // Publication data
  publication: Publication | null;
  manifest: object | null;
  selfLink: string | null;
  localDataKey: string | null;
  // With `listen`, the media overlays the audiobook comes from
  mediaOverlays: MediaOverlays | null;

  // Profile detection
  profile: ReaderProfile | null;

  // Publication metadata
  isRTL: boolean;
  isFXL: boolean;
  hasDisplayTransformability: boolean;
}

const detectProfile = (manifest: Manifest): ReaderProfile => {
  // Check conformsTo in manifest metadata to determine profile
  const metadata = manifest.metadata;
  if (!metadata) return "webPub"; // Default to webPub when no metadata
  
  const conformsTo = metadata.conformsTo;
  if (!conformsTo) return "webPub"; // Default to webPub when no conformsTo
  
  // Handle both string and array formats
  const profiles = Array.isArray(conformsTo) ? conformsTo : [conformsTo];
  
  // Check for audiobook profile first
  if (profiles.some((profile: Profile) => 
    profile === Profile.AUDIOBOOK
  )) {
    return "audio";
  }
  
  // Check for divina profile before epub
  if (profiles.some((profile: Profile) =>
    profile === Profile.DIVINA
  )) {
    return "divina";
  }

  // Check for epub profile
  if (profiles.some((profile: Profile) =>
    profile === Profile.EPUB
  )) {
    return "epub";
  }
  
  // Default to webPub for any other profile or no specific profile
  return "webPub";
};

export const usePublication = ({
  url,
  onError,
  fetcher: customFetcher,
  listen = false
}: UsePublicationOptions): UsePublicationReturn => {
  const dispatch = useAppDispatch();

  // Basic states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ProcessedError | null>(null);
  const [manifest, setManifest] = useState<object | null>(null);
  const [selfLink, setSelfLink] = useState<string | null>(null);
  const [localDataKey, setLocalDataKey] = useState<string | null>(null);
  const [mediaOverlays, setMediaOverlays] = useState<MediaOverlays | null>(null);

  // Publication states
  const [publication, setPublication] = useState<Publication | null>(null);
  const [profile, setProfile] = useState<ReaderProfile | null>(null);

  // Metadata states
  const [isRTL, setIsRTL] = useState(false);
  const [isFXL, setIsFXL] = useState(false);
  const [hasDisplayTransformability, setHasDisplayTransformabilityState] = useState(false);

  // Callers may recreate these on each render, so they are read when used
  const onErrorRef = useRef(onError);
  const fetcherRef = useRef(customFetcher);
  useEffect(() => {
    onErrorRef.current = onError;
    fetcherRef.current = customFetcher;
  }, [onError, customFetcher]);

  // URL validation and loading. Profile, metadata and positions are set
  // before the publication, since readers read them on mount
  useEffect(() => {
    if (!url) {
      const validationError = ErrorHandler.process(new Error('Manifest URL is required'), 'Validation');
      setError(validationError);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Unmounts the previous publication's reader before this one's values are dispatched
    setPublication(null);
    setSelfLink(null);
    setLocalDataKey(null);
    setMediaOverlays(null);
    setManifest(null);
    setProfile(null);
    setIsRTL(false);
    setIsFXL(false);
    setHasDisplayTransformabilityState(false);

    // A newer url supersedes this load
    let cancelled = false;

    const load = async () => {
      try {
        const decodedUrl = decodeURIComponent(url);
        const manifestLink = new Link({ href: decodedUrl });
        const providedFetcher = fetcherRef.current;
        const fetcher = providedFetcher || new HttpFetcher(undefined);

        // Get self-link first
        const link = await fetcher.get(manifestLink).link();
        if (cancelled) return;

        const selfHref = link.toURL(decodedUrl);
        if (!selfHref) throw new Error("Manifest URL could not be resolved");

        // Create fetcher with selfHref for proper URL resolution
        const manifestFetcher = providedFetcher || new HttpFetcher(undefined, selfHref);

        // Fetch manifest with proper fetcher
        const manifestData = await manifestFetcher.get(manifestLink).readAsJSON();
        if (cancelled) return;

        // Parse manifest
        const manifestObj = Manifest.deserialize(manifestData);
        if (!manifestObj) throw new Error("Invalid manifest");
        manifestObj.setSelfLink(selfHref);

        // Fields are only set by the profiles that use them, the others keep the previous publication's
        dispatch(resetPublication());

        let pub = new Publication({
          manifest: manifestObj,
          fetcher: manifestFetcher
        });
        let detectedProfile = detectProfile(manifestObj);
        let loadedMediaOverlays: MediaOverlays | undefined;

        if (listen && hasMediaOverlays(pub)) {
          const mediaOverlays = await MediaOverlays.load(pub);
          if (cancelled) return;
          if (mediaOverlays) {
            pub = mediaOverlays.audioPublication();
            detectedProfile = "audio";
            loadedMediaOverlays = mediaOverlays;
          }
        }

        dispatch(setReaderProfile(detectedProfile));
        if (detectedProfile) {
          // Heal persisted action state that predates this profile
          dispatch(ensureProfileActions({ profile: detectedProfile }));
        }

        // Script mode and RTL detection
        dispatch(setScriptMode(getScriptMode(pub.metadata)));
        const rtl = pub.metadata.effectiveReadingProgression === ReadingProgression.rtl;
        dispatch(setRTL(rtl));

        // Display transformability
        const displayTransformability = pub.metadata.accessibility?.feature?.some(
          feature => feature && feature.value === Feature.DISPLAY_TRANSFORMABILITY.value
        ) || false;
        dispatch(setHasDisplayTransformability(displayTransformability));

        const mediaOverlays = hasMediaOverlays(pub);
        dispatch(setHasMediaOverlays(mediaOverlays));
        dispatch(setHasMediaOverlayActiveClass(mediaOverlays && !!getMediaOverlay(pub.metadata)?.activeClass));

        // FXL detection and positions (epub)
        const fxl = detectedProfile === "epub" && pub.metadata.effectiveLayout === Layout.fixed;
        if (detectedProfile === "epub") {
          dispatch(setFXL(fxl));

          let positionsList: SerializedLocator[] = [];
          try {
            const rawPositions = await pub.positionsFromManifest();
            positionsList = serializePositions(rawPositions) ?? [];
          } catch (error) {
            console.error("Failed to fetch positions:", error);
          }
          if (cancelled) return;
          dispatch(setPositionsList(positionsList));
        }

        if (detectedProfile === "divina") {
          // Natively scrolled detection (webtoon divina is forced scrolled)
          dispatch(setManifestScrolled(pub.metadata.effectiveLayout === Layout.scrolled));

          // Positions: one per readingOrder image, synthesized when the
          // manifest has no position list (mirrors DivinaNavigator's own positions)
          let positionsList: SerializedLocator[] = [];
          try {
            let rawPositions = await pub.positionsFromManifest();
            if (!rawPositions?.length) {
              const n = pub.readingOrder.items.length;
              rawPositions = pub.readingOrder.items.map((link, i) => link.locator.copyWithLocations({
                progression: 0,
                position: i + 1,
                totalProgression: n > 0 ? i / n : 0
              }));
            }
            positionsList = serializePositions(rawPositions) ?? [];
          } catch (error) {
            console.error("Failed to fetch positions:", error);
          }
          if (cancelled) return;
          dispatch(setPositionsList(positionsList));
        }

        // Rendered together, so the reader never gets a key, profile or metadata
        // from another publication than the one it mounts with
        setSelfLink(selfHref);
        setLocalDataKey(`${ selfHref }-current-location`);
        setMediaOverlays(loadedMediaOverlays ?? null);
        setManifest(manifestData as object);
        setProfile(detectedProfile);
        setIsRTL(rtl);
        setIsFXL(fxl);
        setHasDisplayTransformabilityState(displayTransformability);
        setPublication(pub);
        setIsLoading(false);
      } catch (error: unknown) {
        if (cancelled) return;
        console.error("Error loading manifest:", error);
        setError(ErrorHandler.process(error, "Error loading manifest"));
        setIsLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [url, listen, dispatch]);

  // Call onError callback when error changes
  useEffect(() => {
    if (error) {
      onErrorRef.current?.(error);
    }
  }, [error]);

  return {
    isLoading,
    error,
    publication,
    manifest,
    selfLink,
    localDataKey,
    mediaOverlays,
    profile,
    isRTL,
    isFXL,
    hasDisplayTransformability
  };
};

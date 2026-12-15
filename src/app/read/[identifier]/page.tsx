"use client";

import { use, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ErrorDisplay } from "@/components/Misc";
import { PUBLICATION_MANIFESTS } from "@/config/publications";
import { usePublication } from "@/hooks/usePublication";
import { useAppSelector } from "@/lib/hooks";
import { verifyManifestUrl } from "@/app/api/verify-manifest/verifyDomain";
import { proxyCoverUrl } from "@/app/api/proxy/proxyCoverUrl";
import { ErrorHandler, ProcessedError } from "@/helpers/errorHandler";

// Publication only exists client-side, so keep the reader out of the server bundle
const StatefulReaderWrapper = dynamic(
  () => import("@/components/Reader/StatefulReaderWrapper").then(mod => mod.StatefulReaderWrapper),
  { ssr: false }
);

type Params = { identifier: string };

type Props = {
  params: Promise<Params>;
  searchParams: Promise<{ listen?: string }>;
};

export default function BookPage({ params, searchParams }: Props) {
  const [domainError, setDomainError] = useState<ProcessedError | null>(null);
  const identifier = use(params).identifier;
  const listen = use(searchParams).listen !== undefined;
  const isLoading = useAppSelector(state => state.reader.isLoading);
  
  // Check predefined publications, fallback to direct URL
  const manifestUrl = identifier 
    ? PUBLICATION_MANIFESTS[identifier as keyof typeof PUBLICATION_MANIFESTS] || 
      identifier
    : "";

  useEffect(() => {
    if (manifestUrl) {
      verifyManifestUrl(manifestUrl).then(allowed => {
        if (!allowed) {
          const processedDomainError = ErrorHandler.process(
            new Error("Domain not allowed"), 
            "Domain Validation"
          );
          setDomainError(processedDomainError);
        }
      });
    }
  }, [manifestUrl]);

  const { 
    isLoading: publicationLoading, 
    error, 
    publication, 
    profile,
    selfLink,
    localDataKey,
    mediaOverlays
  } = usePublication({
    url: manifestUrl,
    listen,
    onError: (error) => {
      console.error("Publication loading error:", error);
    }
  });

  if (domainError) {
    return (
      <ErrorDisplay 
        error={ domainError }
      />
    );
  }

  return (
    <>
      { error ? (
        <ErrorDisplay error={ error } />
      ) : publication ? (
        <StatefulReaderWrapper
          profile={ profile }
          publication={ publication }
          localDataKey={ localDataKey }
          mediaOverlays={ mediaOverlays ?? undefined }
          publicationKey={ selfLink }
          isLoading={ isLoading || publicationLoading }
          resolveCoverUrl={ proxyCoverUrl }
        />
      ) : null }
    </>
  );
}

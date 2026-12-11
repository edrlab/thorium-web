"use client";

import { useEffect } from "react";

import { Publication } from "@readium/shared";

import { useAppDispatch } from "@/lib/hooks";
import { setReadAloudMetadata } from "@/lib/readAloudPlayerReducer";

// Action targets don't receive the publication, so the player reads it from the store
export const useReadAloudMetadata = (publication: Publication) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const { metadata } = publication;

    dispatch(setReadAloudMetadata({
      title: metadata.title.getTranslation("en"),
      subtitle: metadata.subtitle?.getTranslation("en"),
      authors: metadata.authors?.items.map(author => author.name.getTranslation("en")),
      coverUrl: publication.getCover()?.toURL(publication.baseURL),
      language: metadata.languages?.[0]
    }));

    return () => {
      dispatch(setReadAloudMetadata(null));
    };
  }, [publication, dispatch]);
};

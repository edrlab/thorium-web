"use client";

import React, { cloneElement, isValidElement, useId } from "react";

import publicationGridStyles from "./assets/styles/thorium-web.publicationGrid.module.css";

import { ThGrid } from "@/core/Components";
import { Link } from "react-aria-components";

import classNames from "classnames";

export const DefaultImage = ({
  src,
  alt = ""
}: {
  src: string;
  alt?: string;
}) => (
  <img
    src={ src }
    alt={ alt }
    className={ publicationGridStyles.image }
    loading="lazy"
  />
);

export interface PublicationAction {
  label: string;
  url: string;
}

export interface Publication {
  title: string;
  author: string;
  cover: string;
  url: string;
  rendition?: string;
  actions?: PublicationAction[];
}

export interface PublicationGridProps {
  publications: Publication[];
  columnWidth?: number;
  gap?: string;
  renderCover?: (publication: Publication) => React.ReactElement<React.ImgHTMLAttributes<HTMLImageElement>>;
}

export const PublicationGrid = ({ 
  publications,
  columnWidth = 400,
  gap = "1.5rem",
  renderCover = (publication) => (
    <DefaultImage
      src={ publication.cover }
      alt=""
    />
  ),
}: PublicationGridProps) => {
  const renderCoverWithClass = (publication: Publication) => {
    const cover = renderCover(publication);
    
    if (!isValidElement<React.ImgHTMLAttributes<HTMLImageElement>>(cover)) {
      return (
        <DefaultImage
          src={ publication.cover }
          alt=""
        />
      );
    }

    return cloneElement(cover, {
      className: classNames(
        publicationGridStyles.image,
        cover.props.className
      )
    });
  };

  return (
    <ThGrid
      className={ publicationGridStyles.wrapper }
      items={ publications }
      columnWidth={ columnWidth }
      gap={ gap }
      renderItem={ (publication, index) => (
        <PublicationCard
          key={ index }
          publication={ publication }
          cover={ renderCoverWithClass(publication) }
        />
      ) }
    />
  );
};

// With actions, the card holds their links instead of being one
const PublicationCard = ({
  publication,
  cover
}: {
  publication: Publication;
  cover: React.ReactElement;
}) => {
  const titleId = useId();
  const hasActions = !!publication.actions?.length;

  const content = (
    <>
    <figure className={ publicationGridStyles.cover }>
      { cover }
    </figure>
    <div className={ publicationGridStyles.info }>
      <h2 id={ titleId } className={ publicationGridStyles.title }>
        { publication.title }
      </h2>
      <p className={ publicationGridStyles.author }>
        { publication.author }
      </p>
      { publication.rendition && (
        <p className={ publicationGridStyles.rendition }>
          { publication.rendition }
        </p>
      ) }
      { hasActions && (
        <div className={ publicationGridStyles.actions }>
          { publication.actions?.map((action) => (
            <Link
              key={ action.url }
              href={ action.url }
              className={ publicationGridStyles.action }
              aria-describedby={ titleId }
            >
              { action.label }
            </Link>
          )) }
        </div>
      ) }
    </div>
    </>
  );

  if (hasActions) {
    return (
      <div className={ publicationGridStyles.card }>
        { content }
      </div>
    );
  }

  return (
    <Link
      href={ publication.url }
      className={ publicationGridStyles.card }
    >
      { content }
    </Link>
  );
};

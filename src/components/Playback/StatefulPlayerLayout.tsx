"use client";

import React, { RefObject, useCallback, useRef } from "react";

import { usePlayerLayout } from "./hooks/usePlayerLayout";

export interface StatefulPlayerLayoutProps<T extends string> {
  compact: T[];
  expanded: {
    start: T[];
    end: T[];
  };
  /**
   * Wrapped together in the compact layout when adjacent in its order.
   */
  group: [T, T];
  /**
   * Shrunk down to its min-height before switching to the expanded layout.
   */
  coverRef: RefObject<HTMLElement | null>;
  renderComponent: (component: T) => React.ReactNode;
  className: string;
  compounds: {
    expanded: { className: string };
    expandedStart: { className: string };
    expandedEnd: { className: string };
    group: { className: string };
  };
}

export const StatefulPlayerLayout = <T extends string>({
  compact,
  expanded,
  group,
  coverRef,
  renderComponent,
  className,
  compounds
}: StatefulPlayerLayoutProps<T>) => {
  const wrapperRef = useRef<HTMLElement>(null);
  const { isExpanded } = usePlayerLayout(wrapperRef, coverRef);

  const renderCompactComponents = useCallback(() => {
    const firstIdx = compact.indexOf(group[0]);
    const secondIdx = compact.indexOf(group[1]);
    const adjacent = firstIdx !== -1 && secondIdx !== -1 && Math.abs(firstIdx - secondIdx) === 1;

    if (!adjacent) {
      return compact.map(renderComponent);
    }

    const groupStart = Math.min(firstIdx, secondIdx);
    const nodes: React.ReactNode[] = [];
    for (let i = 0; i < compact.length; i++) {
      if (i === groupStart) {
        nodes.push(
          <div key="group" className={ compounds.group.className }>
            { renderComponent(compact[i]) }
            { renderComponent(compact[i + 1]) }
          </div>
        );
        i++;
      } else {
        nodes.push(renderComponent(compact[i]));
      }
    }
    return nodes;
  }, [compact, group, renderComponent, compounds.group.className]);

  return (
    <article
      ref={ wrapperRef }
      className={ isExpanded ? compounds.expanded.className : className }
    >
      { isExpanded ? (
        <>
          <div className={ compounds.expandedStart.className }>
            { expanded.start.map(renderComponent) }
          </div>
          <div className={ compounds.expandedEnd.className }>
            { expanded.end.map(renderComponent) }
          </div>
        </>
      ) : renderCompactComponents() }
    </article>
  );
};

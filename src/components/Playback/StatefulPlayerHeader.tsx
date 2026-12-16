"use client";

import { CollapsiblePref } from "@/core/Components/Actions/hooks/useCollapsibility";

import { StatefulBackLink } from "../StatefulBackLink";
import { StatefulCollapsibleActionsBar } from "../Actions/StatefulCollapsibleActionsBar";

import { useReaderHeaderBase } from "../hooks/useReaderHeaderBase";
import { useSharedPreferences } from "@/preferences/hooks/useSharedPreferences";

export interface StatefulPlayerHeaderProps {
  actionKeys: string[];
  prefs: CollapsiblePref;
  className: string;
  compounds: {
    backLink: { className: string };
    actions: { className: string };
    overflowMenu: { className: string };
  };
}

export const StatefulPlayerHeader = ({
  actionKeys,
  prefs,
  className,
  compounds
}: StatefulPlayerHeaderProps) => {
  const {
    headerRef, listActionItems, t,
  } = useReaderHeaderBase(actionKeys);

  const { theming } = useSharedPreferences();

  return (
    <div
      ref={ headerRef }
      className={ className }
    >
      { theming.header?.backLink && <StatefulBackLink className={ compounds.backLink.className } /> }

      <StatefulCollapsibleActionsBar
        id="reader-header-overflowMenu"
        items={ listActionItems() }
        prefs={ prefs }
        className={ compounds.actions.className }
        aria-label={ t("reader.app.header.actions") }
        overflowMenuClassName={ compounds.overflowMenu.className }
      />
    </div>
  );
};

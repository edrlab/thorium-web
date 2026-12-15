import { Locator, getCssSelector } from "@readium/shared";

// The position is kept to restore it, with the visible element and its text, which find its media overlay clip
export const withVisibleElement = (locator: Locator, visible?: Locator): Locator => {
  const cssSelector = visible?.locations ? getCssSelector(visible.locations) : undefined;
  if (!visible || !cssSelector || visible.href !== locator.href) return locator;
  const located = locator.copyWithLocations({
    otherLocations: new Map([...(locator.locations?.otherLocations ?? []), ["cssSelector", cssSelector]])
  });
  return new Locator({
    href: located.href,
    type: located.type,
    title: located.title,
    locations: located.locations,
    text: visible.text
  });
};

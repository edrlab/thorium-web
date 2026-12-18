"use client";

import { RefObject, useEffect, useRef, useState } from "react";

import debounce from "debounce";

export const usePlayerLayout = (wrapperRef: RefObject<HTMLElement | null>, coverRef: RefObject<HTMLElement | null>) => {
  const compactMinHeight = useRef<number>(0);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const check = debounce(() => {
      if (!isExpanded) {
        const overflow = el.scrollHeight - el.clientHeight;
        if (overflow > 0) {
          const coverEl = coverRef.current;
          if (coverEl) {
            const minHeight = parseFloat(getComputedStyle(coverEl).minHeight) || 0;
            const newMaxHeight = coverEl.clientHeight - overflow;
            if (newMaxHeight >= minHeight) {
              el.style.setProperty("--th-layout-constraints-cover", `${ newMaxHeight }px`);
              return;
            }
          }
          el.style.removeProperty("--th-layout-constraints-cover");
          compactMinHeight.current = el.scrollHeight;
          setIsExpanded(true);
        } else {
          el.style.removeProperty("--th-layout-constraints-cover");
        }
      } else {
        if (el.clientHeight > compactMinHeight.current) {
          setIsExpanded(false);
        }
      }
    }, 100);

    const observer = new ResizeObserver(check);

    observer.observe(el);
    return () => {
      check.clear();
      observer.disconnect();
    };
  }, [isExpanded, wrapperRef, coverRef]);

  return { isExpanded };
};

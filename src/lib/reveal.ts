"use client";

import type { RefObject } from "react";
import { gsap, SplitText, useGSAP } from "./gsap";
import { prefersReducedMotion } from "./hooks";

/**
 * Headings marked `data-reveal` settle line by line, once, when they enter: each line rises into place and comes up
 * to full strength. The first frame is already readable (70% strength, no blur, large-text contrast holds on every
 * ground), so a heading the trigger never reaches is still read.
 */
export function useHeadingReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (prefersReducedMotion() || !scope.current) return;
      scope.current.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          linesClass: "rise-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.lines,
              { opacity: 0.7, y: "0.4em" },
              {
                opacity: 1,
                y: 0,
                duration: 1.1,
                stagger: 0.09,
                ease: "expo.out",
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              },
            ),
        });
      });
    },
    { scope },
  );
}

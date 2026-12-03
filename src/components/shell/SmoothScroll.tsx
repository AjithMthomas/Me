"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis, scrollToId } from "@/lib/scroll";

/** Lenis on the GSAP ticker, so ScrollTrigger and the smooth scroll share one clock. Off under reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, touchMultiplier: 1.4, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
    }

    const refresh = () => ScrollTrigger.refresh();
    let hashDone = false;
    const settle = () => {
      refresh();
      // Honour a deep link only after the pinned scenes have measured themselves.
      if (!hashDone && location.hash.length > 1) {
        hashDone = true;
        const id = decodeURIComponent(location.hash.slice(1));
        requestAnimationFrame(() => scrollToId(id));
      }
    };
    document.fonts?.ready.then(settle);
    window.addEventListener("load", settle);

    return () => {
      window.removeEventListener("load", settle);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}

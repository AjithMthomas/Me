"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { sound } from "@/lib/sound";
import s from "./SuitUp.module.css";

const PLATES = 8;

/** Plates close over the page and open again. Fired by `window.dispatchEvent(new Event("suit-up"))`. */
export function SuitUp() {
  const root = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const start = () => setRunning(true);
    window.addEventListener("suit-up", start);
    return () => window.removeEventListener("suit-up", start);
  }, []);

  useEffect(() => {
    if (!running || !root.current) return;
    const el = root.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const plates = el.querySelectorAll<HTMLElement>(`.${s.plate}`);
    const hud = el.querySelector<HTMLElement>(`.${s.hud}`);
    const text = el.querySelector<HTMLElement>(`.${s.text}`);
    const ring = el.querySelector<SVGCircleElement>(`.${s.ringDraw}`);
    sound.play("boot");

    const tl = gsap.timeline({ onComplete: () => setRunning(false) });
    if (reduce) {
      tl.fromTo(hud, { opacity: 0 }, { opacity: 1, duration: 0.2 }).to(hud, { opacity: 0, duration: 0.3, delay: 0.9 });
    } else {
      plates.forEach((p, i) => gsap.set(p, { transformOrigin: i % 2 ? "50% 100%" : "50% 0%", scaleY: 0 }));
      tl.to(plates, { scaleY: 1, duration: 0.5, ease: "expo.inOut", stagger: { each: 0.045, from: "center" } })
        .fromTo(hud, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out" }, "-=0.1")
        .fromTo(ring, { strokeDashoffset: 754 }, { strokeDashoffset: 0, duration: 0.7, ease: "expo.out" }, "<")
        .to(text, { duration: 0.6, scrambleText: { text: "Mark VI online", chars: "01<>/#*", speed: 0.6 } }, "<")
        .to(hud, { opacity: 0, scale: 1.08, duration: 0.3, delay: 0.45 })
        .add(() => plates.forEach((p, i) => gsap.set(p, { transformOrigin: i % 2 ? "50% 0%" : "50% 100%" })))
        .to(plates, { scaleY: 0, duration: 0.55, ease: "expo.inOut", stagger: { each: 0.04, from: "edges" } }, "-=0.1");
    }
    return () => {
      tl.kill();
    };
  }, [running]);

  if (!running) return null;
  return (
    <div ref={root} className={s.overlay} aria-hidden="true">
      <div className={s.plates}>
        {Array.from({ length: PLATES }, (_, i) => (
          <span key={i} className={s.plate} data-tone={i % 3 === 1 ? "gold" : "red"} />
        ))}
      </div>
      <div className={s.hud}>
        <svg viewBox="0 0 260 260" className={s.ring}>
          <circle cx="130" cy="130" r="120" className={s.ringBase} />
          <circle cx="130" cy="130" r="120" className={s.ringDraw} />
          <circle cx="130" cy="130" r="98" className={s.ringTicks} />
        </svg>
        <p className={s.text}>Mark VI online</p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import s from "./Reticle.module.css";

const INTERACTIVE = "a, button, [role='tab'], input, textarea, label, [data-cursor]";

/** A ring that trails the pointer on mouse devices and widens over anything clickable. */
export function Reticle() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ring.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 0 : 0.35;
    const xTo = gsap.quickTo(el, "x", { duration: dur, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: dur, ease: "power3.out" });
    let shown = false;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        el.dataset.on = "true";
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
      const text = target?.dataset.cursor ?? "";
      el.dataset.mode = target ? (text ? "label" : "hover") : "idle";
      if (label.current) label.current.textContent = text;
    };
    const leave = () => {
      shown = false;
      el.dataset.on = "false";
    };
    const down = () => {
      el.dataset.press = "true";
    };
    const up = () => {
      el.dataset.press = "false";
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div ref={ring} className={s.ring} data-on="false" data-mode="idle" aria-hidden="true">
      <span ref={label} className={s.label} />
    </div>
  );
}

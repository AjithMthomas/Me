"use client";

import { useEffect, useRef, useState } from "react";
import { sections } from "@/content/profile";
import { useActiveSection } from "@/lib/active-section";
import { ScrollTrigger } from "@/lib/gsap";
import { scrollToId } from "@/lib/scroll";
import s from "./Altimeter.module.css";

/** Right-edge scroll gauge. The marker rides a CSS scroll timeline; JS only places the ticks. */
export function Altimeter() {
  const active = useActiveSection();
  const marker = useRef<HTMLSpanElement>(null);
  const [ticks, setTicks] = useState<{ id: string; label: string; at: number }[]>([]);

  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max <= 0) return;
      setTicks(
        sections.map((x) => {
          const el = document.getElementById(x.id);
          const top = el ? el.getBoundingClientRect().top + scrollY : 0;
          return { id: x.id, label: x.label, at: Math.min(1, Math.max(0, top / max)) };
        }),
      );
    };
    measure();
    ScrollTrigger.addEventListener("refresh", measure);

    const supported = CSS.supports("animation-timeline: scroll()");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (marker.current && max > 0) marker.current.style.setProperty("--p", String(scrollY / max));
    };
    if (!supported) {
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      ScrollTrigger.removeEventListener("refresh", measure);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const label = sections.find((x) => x.id === active)?.label ?? "";
  // the silver phones and the gold close are light grounds: the gauge inks in graphite there
  const ground = active === "phones" || active === "contact" ? "light" : "dark";

  return (
    <div className={s.alt} data-ground={ground} aria-hidden="true">
      <div className={s.track}>
        {ticks.map((t) => (
          <button
            key={t.id}
            type="button"
            tabIndex={-1}
            className={s.tick}
            data-on={t.id === active}
            style={{ top: `${t.at * 100}%` }}
            onClick={() => scrollToId(t.id)}
            title={t.label}
          />
        ))}
        <span ref={marker} className={s.marker}>
          <span className={s.label}>{label}</span>
        </span>
      </div>
    </div>
  );
}

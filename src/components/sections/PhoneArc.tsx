"use client";

import { useCallback, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CountWord, countWord, freelance, whatsappSiteCount } from "@/content/freelance";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/hooks";
import { useHeadingReveal } from "@/lib/reveal";
import { sound } from "@/lib/sound";
import s from "./PhoneArc.module.css";

const TILES = freelance.length * 3;
const STEP = 360 / TILES;
const tiles = Array.from({ length: TILES }, (_, i) => ({ i, site: freelance[i % freelance.length] }));
const pad2 = (n: number) => String(n).padStart(2, "0");
const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Reference 2: a big wheel whose centre sits below the section, phone captures upright on its rim,
 * so the top of the wheel draws the arc. The tile at twelve o'clock is the active one. Scroll turns it;
 * a drag spins it with inertia and settles on a tile; the buttons and the arrow keys step it.
 */
export function PhoneArc() {
  const root = useRef<HTMLElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const angles = useRef({ scroll: 0, user: 0 });
  const userTween = useRef<gsap.core.Tween | null>(null);
  const [active, setActive] = useState(0);
  const [said, setSaid] = useState("");
  const site = freelance[active];
  useHeadingReveal(root);

  const render = useCallback(() => {
    const total = angles.current.scroll + angles.current.user;
    if (wheel.current) wheel.current.style.transform = `rotate(${total.toFixed(3)}deg)`;
    const tile = mod(Math.round(-total / STEP), TILES);
    setActive(tile % freelance.length);
  }, []);

  const turnTo = useCallback(
    (user: number) => {
      userTween.current?.kill();
      if (prefersReducedMotion()) {
        angles.current.user = user;
        render();
        return;
      }
      userTween.current = gsap.to(angles.current, { user, duration: 0.8, ease: "expo.out", onUpdate: render });
    },
    [render],
  );

  /* Snap the user offset so a tile rests at twelve o'clock. Rounds the way `render` picks the active tile,
     so a wheel parked exactly between two tiles still moves on the first press. */
  const snapped = (user: number) => -Math.round(-(angles.current.scroll + user) / STEP) * STEP - angles.current.scroll;

  const step = (dir: 1 | -1) => {
    sound.play("tick");
    const target = snapped(angles.current.user) - dir * STEP;
    turnTo(target);
    const next = freelance[mod(Math.round(-(angles.current.scroll + target) / STEP), TILES) % freelance.length];
    setSaid(`${next.name}, ${next.kind}`);
  };

  /* Scroll turns the wheel while the section crosses the screen. */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Fetch the captures a screen and a half before the wheel arrives.
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom+=150%",
        once: true,
        onEnter: () => wheel.current?.querySelectorAll("img").forEach((img) => (img.loading = "eager")),
      });
      mm.add("(min-width: 820px) and (prefers-reduced-motion: no-preference)", () => {
        const proxy = { p: 0 };
        gsap.to(proxy, {
          p: 1,
          ease: "none",
          onUpdate: () => {
            angles.current.scroll = -proxy.p * STEP * 5;
            render();
          },
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
      });
    },
    { scope: root },
  );

  /* Sideways drag with inertia (touch included: vertical swipes still scroll the page). */
  const drag = useRef<{ x: number; t: number; v: number } | null>(null);
  const radius = () => (wheel.current?.querySelector<HTMLElement>(`.${s.tile}`)?.offsetWidth ?? 180) / 0.26;
  const onDown = (e: React.PointerEvent) => {
    userTween.current?.kill();
    drag.current = { x: e.clientX, t: performance.now(), v: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    const deg = (((e.clientX - d.x) / radius()) * 180) / Math.PI;
    angles.current.user += deg;
    d.v = deg / Math.max(1, now - d.t);
    d.x = e.clientX;
    d.t = now;
    render();
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const flung = angles.current.user + d.v * 220;
    turnTo(snapped(flung));
  };

  return (
    <section id="phones" ref={root} className={`ground-silver ${s.phones}`} aria-labelledby="phones-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="phones-title" className={`h2 ${s.title}`} data-reveal>
            The same {countWord(freelance.length)}, on a phone
          </h2>
          <p className={`lead ${s.lead}`}>
            {CountWord(whatsappSiteCount)} of the {countWord(freelance.length)} hand the visitor to WhatsApp with the message already
            written. That handoff happens here, on the phone.
          </p>
          <div className={s.count}>
            <span className={s.rule} aria-hidden="true" />
            <span className={`numeral ${s.big}`}>{pad2(freelance.length)}</span>
            <span className="readout">Phone captures, 390 px wide</span>
          </div>

          <div className={s.activeBox} style={{ "--tint": site.tint } as CSSProperties}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={site.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              >
                <p className={`display ${s.name}`}>{site.name}</p>
                <p className={`readout ${s.meta}`}>
                  {pad2(active + 1)} <span aria-hidden="true">·</span> {site.kind}
                </p>
              </motion.div>
            </AnimatePresence>
            {/* Arrow keys step the wheel while focus is on these controls. */}
            <div
              className={s.controls}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1);
                else if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1);
                else return;
                e.preventDefault();
              }}
            >
              <a
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ink"
                onClick={() => sound.play("open")}
              >
                Open site<span className="sr-only">: {site.name}</span>
                <ArrowUpRight size={18} aria-hidden className="nudge" />
              </a>
              <button type="button" className={`btn btn--line-dark ${s.icon}`} onClick={() => step(-1)} aria-label="Previous site">
                <ChevronLeft size={20} aria-hidden />
              </button>
              <button type="button" className={`btn btn--line-dark ${s.icon}`} onClick={() => step(1)} aria-label="Next site">
                <ChevronRight size={20} aria-hidden />
              </button>
            </div>
            <p className="sr-only" aria-live="polite">
              {said}
            </p>
          </div>
        </div>
      </div>

      <div
        className={s.arc}
        aria-hidden="true"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        data-cursor="Drag"
      >
        <div ref={wheel} className={s.wheel}>
          <span className={s.dial} />
          {tiles.map(({ i, site: t }) => (
            <div key={i} className={s.tile} style={{ "--a": `${i * STEP}deg` } as CSSProperties} data-on={i % freelance.length === active}>
              <Image src={t.mobile} alt="" fill sizes="220px" quality={70} className={s.img} draggable={false} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image, { getImageProps } from "next/image";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CountWord, freelance, whatsappSiteCount, type FreelanceSite } from "@/content/freelance";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { sound } from "@/lib/sound";
import s from "./Hangar.module.css";

/** Every capture of every site, in order: the drum's cards. */
const cards = freelance.flatMap((site, si) => site.frames.map((src, fi) => ({ src, si, fi, key: `${site.id}-${fi}` })));
const N = cards.length;
const firstCard = freelance.map((_, si) => cards.findIndex((c) => c.si === si));
const pad2 = (n: number) => String(n).padStart(2, "0");
const DRUM = "(min-width: 820px) and (prefers-reduced-motion: no-preference)";

/**
 * Where card i sits when the drum is at position p (a card index, fractional while turning).
 * The centre card is flat and sharp; neighbours tilt away, step back, dim and blur, as on reference 1.
 */
function pose(i: number, p: number, h: number) {
  const d = i - p;
  const a = Math.abs(d);
  const off = a <= 1 ? 0.72 * a : 0.72 + 0.4 * (a - 1);
  const y = Math.sign(d) * off * h;
  const rx = Math.max(-60, Math.min(60, -d * 28));
  return {
    hidden: a > 3.2,
    transform: `translate(-50%, -50%) translateY(${y.toFixed(1)}px) perspective(1400px) rotateX(${rx.toFixed(2)}deg) scale(${(1 - 0.06 * a).toFixed(3)})`,
    z: 100 - Math.round(a * 10),
    // neighbours drop to about 45% brightness with a 3.5px blur, so the centre card is the only sharp thing
    dim: Math.min(0.85, a * 0.55),
    blur: a > 0.15 ? Math.min(a * 3.5, 6) : 0,
    centre: a < 0.5,
  };
}

/** Server and first-paint pose, so the drum reads right before scripts run. */
const initialStyle = (i: number): CSSProperties => {
  const q = pose(i, 0, 380);
  return {
    transform: q.transform,
    zIndex: q.z,
    visibility: q.hidden ? "hidden" : "visible",
    ["--dim" as string]: q.dim.toFixed(3),
  };
};

const ease = [0.16, 1, 0.3, 1] as const;
const block: Variants = {
  in: {},
  show: { transition: { staggerChildren: 0.05 } },
  out: { transition: { staggerChildren: 0.02 } },
};
const rise: Variants = {
  in: { y: "105%" },
  show: { y: 0, transition: { duration: 0.6, ease } },
  out: { y: "-105%", transition: { duration: 0.2, ease: [0.7, 0, 0.84, 0] } },
};
const fade: Variants = {
  in: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
  out: { opacity: 0, transition: { duration: 0.15 } },
};

export function Hangar() {
  const stage = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const jump = useRef<((card: number) => void) | null>(null);
  const pos = useRef(0);
  const [active, setActive] = useState(0);
  const site = freelance[active];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DRUM, () => {
        const els = gsap.utils.toArray<HTMLElement>(`.${s.card}`, drum.current);
        if (!els.length || !stage.current) return;
        // Fetch every capture a screen and a half before the drum arrives, so no card turns in blank.
        ScrollTrigger.create({
          trigger: stage.current,
          start: "top bottom+=150%",
          once: true,
          onEnter: () => drum.current?.querySelectorAll("img").forEach((img) => (img.loading = "eager")),
        });
        let h = els[0].offsetHeight;
        let last = -1;
        const proxy = { p: 0 };

        const render = () => {
          const p = proxy.p;
          pos.current = p;
          els.forEach((el, i) => {
            const q = pose(i, p, h);
            el.style.visibility = q.hidden ? "hidden" : "visible";
            if (q.hidden) return;
            el.style.transform = q.transform;
            el.style.zIndex = String(q.z);
            el.style.setProperty("--dim", q.dim.toFixed(3));
            el.style.filter = q.blur ? `blur(${q.blur.toFixed(2)}px)` : "none";
            el.dataset.cursor = q.centre ? "Open" : "View";
          });
          const nearest = Math.round(p);
          const si = cards[nearest].si;
          if (si !== last) {
            last = si;
            setActive(si);
          }
          stage.current?.style.setProperty("--prog", (p / (N - 1)).toFixed(4));
          if (counter.current) counter.current.textContent = `${pad2(nearest + 1)} / ${pad2(N)}`;
        };

        const tween = gsap.to(proxy, {
          p: N - 1,
          ease: "none",
          onUpdate: render,
          scrollTrigger: {
            trigger: stage.current,
            pin: true,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 3)}`,
            scrub: 0.5,
            invalidateOnRefresh: true,
            onRefresh: () => {
              h = els[0].offsetHeight;
              render();
            },
          },
        });
        render();

        jump.current = (card: number) => {
          const st = tween.scrollTrigger;
          if (!st) return;
          scrollToY(st.start + (st.end - st.start) * (card / (N - 1)));
        };
        return () => {
          jump.current = null;
        };
      });
    },
    { scope: stage },
  );

  const onDrumClick = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(`.${s.card}`);
    if (!el) return;
    const i = Number(el.dataset.i);
    if (Math.abs(i - pos.current) < 0.5) {
      sound.play("open");
      window.open(freelance[cards[i].si].url, "_blank", "noopener,noreferrer");
    } else {
      sound.play("tick");
      jump.current?.(i);
    }
  };

  return (
    <section id="work" className={s.hangar}>
      {/* Desktop: the pinned drum */}
      <div ref={stage} className={s.stage} style={{ "--tint": site.tint } as CSSProperties}>
        <div className={`wrap ${s.grid}`}>
          <div className={s.left}>
            <h2 className={s.title}>{CountWord(freelance.length)} client sites, live now</h2>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={site.id} className={s.swap} variants={block} initial="in" animate="show" exit="out">
                <div className={s.mask}>
                  <motion.p variants={rise} className={`numeral ${s.num}`}>
                    {pad2(active + 1)}
                    <span className={s.of}>/{pad2(freelance.length)}</span>
                  </motion.p>
                </div>
                <h3 className={`display ${s.name}`}>
                  {site.title.map((line) => (
                    <span key={line} className={s.mask}>
                      <motion.span variants={rise} className={s.line}>
                        {line}
                      </motion.span>
                    </span>
                  ))}
                </h3>
                <motion.p variants={fade} className={`readout ${s.meta}`}>
                  {site.kind} <span aria-hidden="true">·</span> {site.place}
                </motion.p>
                <motion.ul variants={fade} className={s.built}>
                  {site.built.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </motion.ul>
              </motion.div>
            </AnimatePresence>

            <div className={s.foot}>
              <div className={s.actions}>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary"
                  onClick={() => sound.play("open")}
                >
                  Open live site<span className="sr-only">: {site.name}</span>
                  <ArrowUpRight size={18} aria-hidden className="nudge" />
                </a>
                <span className={`readout ${s.host}`}>{site.host}</span>
              </div>
              <nav aria-label="Freelance sites">
                <ol className={s.index}>
                  {freelance.map((f, i) => (
                    <li key={f.id}>
                      <button
                        type="button"
                        className={s.dot}
                        aria-label={`${pad2(i + 1)} ${f.name}`}
                        aria-current={i === active ? "true" : undefined}
                        data-cursor={f.name}
                        onClick={() => {
                          sound.play("tick");
                          jump.current?.(firstCard[i]);
                        }}
                      >
                        {pad2(i + 1)}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>

          <div className={s.drumCol}>
            <div className={s.glow} aria-hidden="true" />
            <div ref={drum} className={s.drum} aria-hidden="true" onClick={onDrumClick}>
              {cards.map((c, i) => (
                <div key={c.key} className={s.card} data-i={i} style={initialStyle(i)}>
                  <div className={s.bar}>
                    <span className={s.pip} />
                    <span className={s.barHost}>{freelance[c.si].host}</span>
                  </div>
                  <div className={s.shot}>
                    <Image
                      src={c.src}
                      alt=""
                      fill
                      sizes="(min-width: 1200px) 600px, 56vw"
                      quality={70}
                      className={s.img}
                      draggable={false}
                    />
                  </div>
                </div>
              ))}
              {/* the lock frame the centre card lands in */}
              <span className={s.lock}>
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>

          <div className={s.right} aria-hidden="true">
            <span className={s.rule}>
              <span className={s.fill} />
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.ul key={site.id} className={`readout ${s.words}`} variants={fade} initial="in" animate="show" exit="out">
                {site.readout.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </motion.ul>
            </AnimatePresence>
            <p className={`readout ${s.counter}`}>
              Frame <span ref={counter}>01 / {pad2(N)}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion: a plain list, "Open site" first */}
      <div className={`wrap ${s.listView}`}>
        <h2 className={`h2 ${s.listTitle}`}>{CountWord(freelance.length)} client sites, live now</h2>
        <p className={`lead ${s.listLead}`}>
          {CountWord(freelance.length)} sites I built end to end, each one live. {CountWord(whatsappSiteCount)} of them hand
          the visitor to WhatsApp with the message already written.
        </p>
        <ol className={s.list}>
          {freelance.map((f) => (
            <li key={f.id} className={s.item} style={{ "--tint": f.tint } as CSSProperties}>
              <ListShot site={f} />
              <div className={s.itemBody}>
                <h3 className={`display ${s.itemName}`}>{f.name}</h3>
                <p className={`readout ${s.itemMeta}`}>
                  {f.kind} <span aria-hidden="true">·</span> {f.place}
                </p>
                <a href={f.url} target="_blank" rel="noopener noreferrer" className={`btn btn--primary ${s.itemBtn}`}>
                  Open site<span className="sr-only">: {f.name}</span>
                  <ArrowUpRight size={18} aria-hidden className="nudge" />
                </a>
              </div>
              <ul className={s.itemBuilt}>
                {f.built.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The phone capture on phones, the desktop hero capture on wide screens with reduced motion. */
function ListShot({ site }: { site: FreelanceSite }) {
  const alt = `${site.name} website`;
  const {
    props: { srcSet: wide },
  } = getImageProps({ alt, src: site.frames[0], width: 1440, height: 900, quality: 70, sizes: "46vw" });
  const { props: phone } = getImageProps({ alt, src: site.mobile, width: 780, height: 1688, quality: 70, sizes: "40vw" });
  return (
    <picture className={s.itemShot}>
      <source media="(min-width: 820px)" srcSet={wide} sizes="46vw" />
      <img {...phone} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}

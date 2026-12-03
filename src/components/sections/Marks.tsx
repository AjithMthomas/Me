"use client";

import { useRef, type CSSProperties } from "react";
import { MessageCircle } from "lucide-react";
import { marks } from "@/content/marks";
import { whatsappLink } from "@/content/profile";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/hooks";
import { useHeadingReveal } from "@/lib/reveal";
import { sound } from "@/lib/sound";
import s from "./Marks.module.css";

const last = marks[marks.length - 1];

/**
 * Experience and education as an armory gantry: each Mark's numeral stands on one shared rail with its readout
 * hanging under it. A gold line runs the rail with the scroll and lights each Mark as it arrives; the last bay is
 * left open and holds the action.
 */
export function Marks() {
  const root = useRef<HTMLElement>(null);
  useHeadingReveal(root);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const bays = gsap.utils.toArray<HTMLElement>(`.${s.bay}`);
      const set = (p: number) =>
        bays.forEach((el, i) => {
          // each bay's stretch of rail fills in turn; the Mark lights once its stretch is mostly gold
          const f = gsap.utils.clamp(0, 1, p * bays.length - i);
          el.style.setProperty("--f", f.toFixed(3));
          el.dataset.lit = String(f > 0.6);
        });
      const proxy = { p: 0 };
      set(0);
      gsap.to(proxy, {
        p: 1,
        ease: "none",
        onUpdate: () => set(proxy.p),
        scrollTrigger: { trigger: `.${s.gantry}`, start: "top 80%", end: "bottom 65%", scrub: 0.5 },
      });
    },
    { scope: root },
  );

  return (
    <section id="experience" ref={root} className={`sect ${s.marks}`} aria-labelledby="marks-title">
      <div className="wrap">
        <header className={s.head}>
          <h2 id="marks-title" className={`h2 ${s.title}`} data-reveal>
            Experience and training, Mark I to Mark {last.mark}
          </h2>
          <p className={`lead ${s.lead}`}>
            From a BCA in 2019 to full stack roles at Zil Money and Neeraali, with a contract at Anvenssa alongside.
          </p>
        </header>

        <ol className={s.gantry}>
          {marks.map((m) => {
            const kind = m.kind === "Next" ? "next" : m.kind === "Education" ? "education" : "role";
            return (
              <li key={m.mark} className={s.bay} data-kind={kind} data-lit="true" style={{ "--f": 1 } as CSSProperties}>
                <p className={`numeral ${s.num}`} aria-hidden="true">
                  {m.mark}
                </p>
                <span className={s.rail} aria-hidden="true">
                  <span className={s.fill} />
                </span>
                <div className={s.info}>
                  <h3 className={s.role}>
                    <span className="sr-only">Mark {m.mark}: </span>
                    {m.title}
                  </h3>
                  <p className={s.org}>{m.org}</p>
                  <p className={`readout ${s.meta}`}>{kind === "next" ? m.period : `${m.kind} · ${m.period}`}</p>
                  <p className={s.body}>{m.body}</p>
                  {kind === "next" && (
                    <a
                      href={whatsappLink("Hi Ajith, I have a role I'd like to talk about.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn btn--ink ${s.cta}`}
                      onClick={() => sound.play("open")}
                    >
                      <MessageCircle size={18} aria-hidden />
                      Talk about a role
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { profile } from "@/content/profile";
import { countWord, freelance } from "@/content/freelance";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/hooks";
import { useHeadingReveal } from "@/lib/reveal";
import s from "./Pilot.module.css";

const facts = [
  { term: "Based in", value: `${profile.city}, ${profile.country}` },
  { term: "Experience", value: profile.experience },
  { term: "Degree", value: "BCA, Bangalore University" },
  { term: "Training", value: "Brototype: Python Django + React" },
  { term: "Works in", value: "Angular, React, Next.js, Node, Django, FastAPI, AWS" },
  { term: "Looking for", value: "Full stack and frontend roles, freelance builds" },
];

export function Pilot() {
  const root = useRef<HTMLElement>(null);
  useHeadingReveal(root);

  /* The bio's words light from muted to ink as it passes through the middle of the screen. */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const bio = root.current?.querySelector<HTMLElement>(`.${s.bio}`);
      if (!bio) return;
      SplitText.create(bio, {
        type: "words",
        wordsClass: s.word,
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { "--lit": 0 },
            {
              "--lit": 1,
              stagger: 0.08,
              ease: "none",
              scrollTrigger: { trigger: bio, start: "top 78%", end: "bottom 42%", scrub: 0.6 },
            },
          ),
      });
      gsap.fromTo(
        `.${s.row}`,
        { opacity: 0.7, x: 16 },
        {
          opacity: 1,
          x: 0,
          stagger: 0.07,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: { trigger: `.${s.facts}`, start: "top 82%", once: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section id="pilot" ref={root} className={`sect ${s.pilot}`} aria-labelledby="pilot-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.left}>
          <h2 id="pilot-title" className={`h2 ${s.title}`} data-reveal>
            From the database to the last pixel.
          </h2>
          <p className={s.bio}>
            I&apos;m Ajith, a full stack developer in Bengaluru. I work across Angular, React, Next.js, Node.js, Django and
            FastAPI, and I carry a feature the whole way: the table it lives in, the API that serves it, the screen people
            touch and the deploy that ships it. Fintech, restaurant and admissions platforms at work; {countWord(freelance.length)} live client sites on my
            own.
          </p>
        </div>

        <dl className={s.facts}>
          {facts.map((f) => (
            <div key={f.term} className={s.row}>
              <dt className="readout">{f.term}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

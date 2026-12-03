"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, Download, Mail, Pause, Play } from "lucide-react";
import { introCaptions, profile } from "@/content/profile";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/hooks";
import { scrollToId } from "@/lib/scroll";
import { sound } from "@/lib/sound";
import { ReactorCore } from "@/components/hud/ReactorCore";
import { GithubIcon, LinkedinIcon } from "@/components/hud/SocialIcons";
import s from "./Hero.module.css";

const BARS = 72;
const R_PROGRESS = 104;
const C_PROGRESS = 2 * Math.PI * R_PROGRESS;
const isIOS = () =>
  typeof navigator !== "undefined" &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

function useIstClock() {
  const [time, setTime] = useState("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const level = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const audio = useRef<{ el: HTMLAudioElement; analyser: AnalyserNode | null; data: Uint8Array<ArrayBuffer> | null } | null>(null);
  const bars = useRef<SVGGElement>(null);
  const progress = useRef<SVGCircleElement>(null);
  const [playing, setPlaying] = useState(false);
  const [caption, setCaption] = useState<number>(-1);
  const time = useIstClock();

  /* Entrance, once: the suit powers on. Everything starts dim but legible (the boot script painted this first frame
     already, see lib/boot.ts); the two actions never wait for it. */
  useGSAP(
    () => {
      const html = document.documentElement;
      if (prefersReducedMotion()) {
        html.removeAttribute("data-enter");
        return;
      }
      const q = gsap.utils.selector(root);
      const name = q(`.${s.name}`)[0];
      const role = q(`.${s.role}`)[0];
      const dim = { opacity: 0.35, filter: "blur(2px)" };
      const lit = { opacity: 1, filter: "blur(0px)", clearProps: "filter" };
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      SplitText.create(name, {
        type: "chars",
        autoSplit: true,
        onSplit: (self) => tl.fromTo(self.chars, dim, { ...lit, duration: 1.1, stagger: 0.05 }, 0.1),
      });
      tl.fromTo(
        role,
        dim,
        { ...lit, duration: 1, scrambleText: { text: role.textContent ?? "", chars: "▮▯01/", speed: 0.5, revealDelay: 0.2 } },
        0.35,
      )
        .fromTo(q(`.${s.lead}, .${s.contacts}`), { opacity: 0.5 }, { opacity: 1, duration: 1, stagger: 0.1 }, 0.55)
        .fromTo(q(`.${s.rings}`), { scale: 0.82, rotate: -40, opacity: 0.2 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.6 }, 0.2)
        .fromTo(q(`.${s.core}`), { opacity: 0 }, { opacity: 1, duration: 1.8, ease: "power2.out" }, 0.5)
        .fromTo(q(`.${s.figure}, .${s.pad}`), { opacity: 0.2 }, { opacity: 1, duration: 1.4 }, 0.3);
      q(`[data-scramble]`).forEach((el, i) =>
        tl.to(el, { duration: 1, scrambleText: { text: el.textContent ?? "", chars: "01<>/", speed: 0.6, revealDelay: 0.3 } }, 0.6 + i * 0.12),
      );
      // The timeline now holds every first-frame style inline, so the pre-paint mark can go.
      html.removeAttribute("data-enter");
    },
    { scope: root },
  );

  /* Pointer parallax: CSS vars for the rig and the figure, a ref for the shader. */
  useEffect(() => {
    const el = stage.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersReducedMotion()) return;
    let raf = 0;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / innerWidth) * 2 - 1;
      target.y = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(step);
    };
    const step = () => {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      el.style.setProperty("--mx", cur.x.toFixed(4));
      el.style.setProperty("--my", cur.y.toFixed(4));
      pointer.current = { x: cur.x, y: cur.y };
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  /* Voice intro with an analyser driving the core, the waveform and the captions. */
  const stop = useCallback(() => {
    audio.current?.el.pause();
    setPlaying(false);
    setCaption(-1);
    level.current = 0;
  }, []);

  useEffect(() => {
    if (!playing) return;
    const a = audio.current;
    if (!a) return;
    let raf = 0;
    const lines = bars.current?.children;
    const ring = progress.current;
    const loop = () => {
      const { el, analyser, data } = a;
      let avg = 0;
      if (analyser && data) {
        analyser.getByteFrequencyData(data);
        for (let i = 0; i < BARS && lines; i++) {
          const v = data[Math.floor((i / BARS) * data.length * 0.7)] / 255;
          avg += v;
          (lines[i] as SVGLineElement).setAttribute("y2", String(-(108 + v * 14)));
        }
        avg /= BARS;
      } else {
        avg = 0.35 + Math.sin(performance.now() / 140) * 0.2;
        for (let i = 0; i < BARS && lines; i++) {
          const v = 0.3 + 0.3 * Math.sin(performance.now() / 120 + i * 0.7);
          (lines[i] as SVGLineElement).setAttribute("y2", String(-(108 + v * 12)));
        }
      }
      level.current = Math.min(1, avg * 1.8);
      const ratio = el.duration ? el.currentTime / el.duration : 0;
      if (ring) ring.style.strokeDashoffset = String(C_PROGRESS * (1 - ratio));
      let idx = 0;
      introCaptions.forEach((c, i) => {
        if (ratio >= c.from) idx = i;
      });
      setCaption(idx);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (lines) for (const l of Array.from(lines)) l.setAttribute("y2", "-108");
      if (ring) ring.style.strokeDashoffset = String(C_PROGRESS);
    };
  }, [playing]);

  useEffect(() => () => audio.current?.el.pause(), []);

  const toggle = async () => {
    if (playing) {
      stop();
      return;
    }
    if (!audio.current) {
      const el = new Audio(profile.intro);
      el.preload = "auto";
      let analyser: AnalyserNode | null = null;
      let data: Uint8Array<ArrayBuffer> | null = null;
      // iOS routes Web Audio through the ringer switch; play the file directly there.
      if (!isIOS()) {
        try {
          const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          const ctx = new Ctor!();
          const src = ctx.createMediaElementSource(el);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.75;
          src.connect(analyser).connect(ctx.destination);
          data = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
          if (ctx.state === "suspended") await ctx.resume();
        } catch {
          analyser = null;
        }
      }
      el.addEventListener("ended", stop);
      audio.current = { el, analyser, data };
    }
    const el = audio.current.el;
    el.currentTime = el.ended ? 0 : el.currentTime;
    try {
      await el.play();
      sound.play("open");
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <section id="top" ref={root} className={s.hero} aria-labelledby="hero-title">
      <div className={s.backdrop} aria-hidden="true" />

      <div className={`wrap ${s.corners}`} aria-hidden="true">
        <div className={`${s.corner} ${s.tl}`}>
          <span className={s.rule} />
          <ul className="readout">
            {["Angular", "React", "Next.js", "Django"].map((x) => (
              <li key={x} data-scramble>
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className={`${s.corner} ${s.tr}`}>
          <p className="readout">
            <span data-scramble>{profile.city}</span>
            <br />
            <span className={s.clock}>IST {time}</span>
          </p>
          <span className={s.rule} />
        </div>
        <div className={`${s.corner} ${s.bl}`}>
          <span className={`readout ${s.scrollCue}`}>
            <span className={s.scrollLine} />
            Scroll
          </span>
        </div>
        <div className={`${s.corner} ${s.br}`}>
          <p className="readout">
            <span className="live-dot" /> <span data-scramble>Open to roles</span>
            <br />
            <span data-scramble>and freelance builds</span>
          </p>
          <span className={s.rule} />
        </div>
      </div>

      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h1 id="hero-title" className={s.title}>
            <span className={`display ${s.name}`}>{profile.name}</span>
            <span className={`display ${s.role}`}>Full stack developer, {profile.city}</span>
          </h1>
          <p className={`lead ${s.lead}`}>
            I build web apps end to end in Angular, React, Next.js, Node and Django: the schema, the API, the screens and the
            deploy. <strong className={s.strong}>{profile.experience}.</strong>
          </p>
          <div className={s.actions}>
            <a
              href="#work"
              className="btn btn--primary"
              onClick={(e) => {
                e.preventDefault();
                sound.play("tick");
                scrollToId("work");
              }}
            >
              See freelance sites
              <ArrowDownRight size={18} aria-hidden className="nudge" />
            </a>
            <a href={profile.resume} download={profile.resumeFile} className="btn btn--ghost">
              Download résumé
              <Download size={17} aria-hidden />
            </a>
          </div>
          <ul className={s.contacts}>
            <li>
              <a href={`mailto:${profile.email}`} className="tlink">
                <Mail size={15} aria-hidden /> Email
              </a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="tlink">
                <GithubIcon size={15} /> GitHub
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="tlink">
                <LinkedinIcon size={15} /> LinkedIn
              </a>
            </li>
          </ul>
        </div>

        <div ref={stage} className={s.stage}>
          <div className={s.rig}>
            <div className={s.glow} aria-hidden="true" />
            <ReactorCore level={level} pointer={pointer} className={s.core} />
            <svg viewBox="-130 -130 260 260" className={s.rings} aria-hidden="true">
              <g className={s.spinSlow}>
                <circle r="98" className={s.ticks} />
                <circle r="98" className={s.hair} />
              </g>
              <g className={s.spinBack}>
                <circle r="90" className={s.arcs} />
              </g>
              <circle r="82" className={s.dash} />
              <g className={s.cross}>
                {[0, 90, 180, 270].map((d) => (
                  <line key={d} x1="0" y1="-112" x2="0" y2="-121" transform={`rotate(${d})`} />
                ))}
              </g>
              <g ref={bars} className={s.bars} data-on={playing}>
                {Array.from({ length: BARS }, (_, i) => (
                  <line key={i} x1="0" y1="-106" x2="0" y2="-108" transform={`rotate(${(i * 360) / BARS})`} />
                ))}
              </g>
              <circle
                ref={progress}
                r={R_PROGRESS}
                className={s.progress}
                style={{ strokeDasharray: C_PROGRESS, strokeDashoffset: C_PROGRESS }}
              />
              <text x="-122" y="-104" className={s.svgLabel}>
                PILOT LOCK
              </text>
              <text x="70" y="118" className={s.svgLabel}>
                MK VI
              </text>
            </svg>
          </div>
          <div className={s.pad} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <Image
            src={profile.character}
            alt="Ajith as a 3D character in a white shirt, with a laptop bag"
            width={440}
            height={1288}
            priority
            unoptimized
            className={s.figure}
          />
          <button
            type="button"
            className={s.play}
            onClick={toggle}
            aria-pressed={playing}
            aria-label={playing ? "Stop the voice intro" : "Play a 26-second voice intro"}
            data-cursor={playing ? "Stop" : "Listen"}
          >
            <span className={s.playIcon}>{playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}</span>
            <span>{playing ? "Stop intro" : "Play intro"}</span>
            <span className={s.playTime}>0:26</span>
          </button>
          <p className={s.captions} aria-live="polite" data-on={playing && caption >= 0}>
            {caption >= 0 ? introCaptions[caption].text : ""}
          </p>
        </div>
      </div>
    </section>
  );
}

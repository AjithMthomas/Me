"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft } from "lucide-react";
import { complete, quickCommands, run, type Effect, type LineKind, type OutLine } from "@/lib/console/commands";
import { DRILL_SECONDS, drillSequence, scoreDrill, type DrillAttempt } from "@/lib/console/drill";
import { freelance } from "@/content/freelance";
import { cases } from "@/content/cases";
import { sections } from "@/content/profile";
import { scrollToId } from "@/lib/scroll";
import { sound } from "@/lib/sound";
import { applyTheme, currentTheme } from "@/lib/theme";
import { useHeadingReveal } from "@/lib/reveal";
import s from "./Console.module.css";

type Kind = LineKind | "cmd";
type Line = Omit<OutLine, "kind"> & { kind: Kind; id: number; i: number };
type Drill = { words: string[]; index: number; attempts: DrillAttempt[]; endsAt: number | null; left: number };

const BEST_KEY = "drill-best";
const MAX_LINES = 240;
let nextId = 0;

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

/** The arena: a working terminal for this page. Every command runs in the visitor's browser. */
export function Console() {
  const root = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const booted = useRef(false);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [drill, setDrill] = useState<Drill | null>(null);
  const drillRef = useRef<Drill | null>(null);
  useHeadingReveal(root);

  useEffect(() => {
    drillRef.current = drill;
  }, [drill]);

  const print = (batch: { kind: Kind; text: string; href?: string; download?: string }[]) =>
    setLines((prev) => {
      const next = batch.map((l, i) => ({ ...l, id: nextId++, i }));
      return [...prev, ...next].slice(-MAX_LINES);
    });

  /* Boot lines the first time the console comes into view. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || booted.current) return;
        booted.current = true;
        io.disconnect();
        print([
          { kind: "head", text: "ARC console, Mark VI" },
          { kind: "dim", text: `Loaded: ${sections.length} sections, ${freelance.length} live sites, ${cases.length} case files.` },
          { kind: "out", text: "Type help, or tap a command below." },
        ]);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Keep the newest line in view. */
  useEffect(() => {
    const o = output.current;
    if (o) o.scrollTop = o.scrollHeight;
  }, [lines, drill]);

  const finishDrill = (d: Drill, quit = false) => {
    setDrill(null);
    if (quit) {
      print([{ kind: "dim", text: "Drill stopped." }]);
      return;
    }
    const r = scoreDrill(d.attempts, DRILL_SECONDS);
    const best = readBest();
    const isBest = r.wpm > best;
    if (isBest) {
      try {
        localStorage.setItem(BEST_KEY, String(r.wpm));
      } catch {}
    }
    sound.play(isBest ? "confirm" : "open");
    print([
      { kind: "head", text: "Drill complete" },
      { kind: "out", text: `${r.wpm} words a minute · ${r.correct} correct · ${r.misses} missed · ${r.accuracy}% accuracy` },
      { kind: isBest ? "ok" : "dim", text: isBest ? "New best on this browser." : `Best on this browser: ${best} words a minute.` },
    ]);
  };

  /* Drill clock: ticks the seconds and ends the drill at zero. */
  const drillEnds = drill?.endsAt ?? null;
  useEffect(() => {
    if (drillEnds === null) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((drillEnds - Date.now()) / 1000));
      if (left > 0) {
        setDrill((d) => (d && d.left !== left ? { ...d, left } : d));
        return;
      }
      window.clearInterval(id);
      if (drillRef.current) finishDrill(drillRef.current);
    }, 200);
    return () => window.clearInterval(id);
    // finishDrill only reads refs and setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drillEnds]);

  const origin = () => {
    const r = input.current?.getBoundingClientRect();
    return r ? { x: r.left + 40, y: r.top + r.height / 2 } : undefined;
  };

  const effect = async (e: Effect) => {
    switch (e.type) {
      case "scroll":
        scrollToId(e.target);
        break;
      case "open":
        window.open(e.url, "_blank", "noopener,noreferrer");
        break;
      case "download": {
        const a = document.createElement("a");
        a.href = e.url;
        a.download = e.filename;
        a.click();
        break;
      }
      case "theme":
        applyTheme(e.name, origin());
        break;
      case "suit":
        window.dispatchEvent(new Event("suit-up"));
        break;
      case "clear":
        setLines([]);
        break;
      case "sound":
        sound.set(e.on);
        break;
      case "history":
        print(
          history.current.length
            ? history.current.map((h, i) => ({ kind: "out" as const, text: `${String(i + 1).padStart(3, " ")}  ${h}` }))
            : [{ kind: "dim", text: "No history yet." }],
        );
        break;
      case "whoami":
        print(whoami());
        break;
      case "scan":
        print(await scan());
        break;
      case "drill":
        setDrill({ words: drillSequence(Date.now() & 0xffff), index: 0, attempts: [], endsAt: null, left: DRILL_SECONDS });
        break;
    }
  };

  const exec = (raw: string) => {
    const text = raw.trim();
    print([{ kind: "cmd", text: text || " " }]);
    if (!text) return;
    history.current = [...history.current.filter((h) => h !== text), text].slice(-50);
    cursor.current = -1;
    const res = run(text, { theme: currentTheme() });
    sound.play(res.lines.some((l) => l.kind === "err") ? "error" : "tick");
    if (res.lines.length) print(res.lines);
    if (res.effect) void effect(res.effect);
  };

  const submitDrillWord = () => {
    if (!drill) return;
    const typed = value.trim();
    if (!typed) return;
    const word = drill.words[drill.index];
    sound.play(typed === word ? "tick" : "error");
    setDrill({ ...drill, index: drill.index + 1, attempts: [...drill.attempts, { word, typed }] });
    setValue("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (drill) {
      submitDrillWord();
      return;
    }
    exec(value);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (drill) {
      if (e.key === "Escape") {
        e.preventDefault();
        finishDrill(drill, true);
      } else if (e.key === " ") {
        e.preventDefault();
        submitDrillWord();
      }
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const h = history.current;
      if (!h.length) return;
      e.preventDefault();
      let c = cursor.current === -1 ? h.length : cursor.current;
      c = e.key === "ArrowUp" ? Math.max(0, c - 1) : c + 1;
      if (c >= h.length) {
        cursor.current = -1;
        setValue("");
      } else {
        cursor.current = c;
        setValue(h[c]);
      }
    } else if (e.key === "Tab") {
      const options = complete(value);
      if (!options.length) return;
      e.preventDefault();
      if (options.length === 1) {
        setValue(`${options[0]} `);
      } else {
        const prefix = options.reduce((p, o) => {
          let i = 0;
          while (i < p.length && p[i] === o[i]) i++;
          return p.slice(0, i);
        });
        if (prefix.length > value.length) setValue(prefix);
        print([{ kind: "dim", text: options.join("   ") }]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  const onChange = (v: string) => {
    if (drill && drill.endsAt === null && v.trim()) setDrill({ ...drill, endsAt: Date.now() + DRILL_SECONDS * 1000 });
    setValue(drill ? v.replace(/\s/g, "") : v);
  };

  return (
    <section id="console" ref={root} className={`sect ${s.console}`} aria-labelledby="console-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h2 id="console-title" className={`h2 ${s.title}`} data-reveal>
            ARC console
          </h2>
          <p className={`lead ${s.lead}`}>
            A working terminal for this page. Type <code>help</code>, or tap a command. It can repaint the site, run the
            suit-up, open any client site, scan this page and time your typing. Nothing leaves your browser.
          </p>
        </div>

        <div className={`brackets ${s.term}`} onClick={(e) => (e.target as HTMLElement).closest("a, button") || input.current?.focus()}>
          <div className={s.bar}>
            <span className={s.lights} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="readout">arc-console — visitor@mark-vi</span>
            <span className={`readout ${s.state}`}>{drill ? "drill" : "ready"}</span>
          </div>

          <div ref={output} className={s.output} role="log" aria-label="Console output" data-lenis-prevent>
            <ul className={s.lines}>
              {lines.map((l) => (
                <li key={l.id} className={s.line} data-kind={l.kind} style={{ ["--i" as string]: Math.min(l.i, 30) }}>
                  {l.kind === "cmd" ? (
                    <>
                      <span className={s.prompt} aria-hidden="true">
                        ›
                      </span>{" "}
                      {l.text}
                    </>
                  ) : l.href ? (
                    <a
                      href={l.href}
                      download={l.download}
                      target={l.download || l.href.startsWith("#") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className="tlink"
                    >
                      {l.text}
                    </a>
                  ) : (
                    l.text
                  )}
                </li>
              ))}
            </ul>

            <AnimatePresence>
              {drill && (
                <motion.div
                  className={s.drill}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className={s.drillTop}>
                    <span className="readout">{drill.endsAt === null ? "Starts when you type" : `0:${String(drill.left).padStart(2, "0")} left`}</span>
                    <span className="readout">
                      {drill.attempts.filter((a) => a.typed === a.word).length} correct
                    </span>
                  </div>
                  <p className={s.drillWords} aria-live="polite">
                    <span className={s.drillNow}>{drill.words[drill.index]}</span>{" "}
                    <span className={s.drillNext} aria-hidden="true">
                      {drill.words.slice(drill.index + 1, drill.index + 4).join(" ")}
                    </span>
                  </p>
                  <span className={s.drillClock} aria-hidden="true">
                    <span style={{ transform: `scaleX(${drill.endsAt === null ? 1 : drill.left / DRILL_SECONDS})` }} />
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <form className={s.form} onSubmit={onSubmit}>
            <label htmlFor="arc-input" className={s.ps1}>
              <span className="sr-only">{drill ? "Type the word shown" : "Command"}</span>
              <span aria-hidden="true">{drill ? "drill ›" : "mark-vi ›"}</span>
            </label>
            <input
              ref={input}
              id="arc-input"
              className={s.input}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={drill ? "next" : "go"}
              placeholder={drill ? "" : "help"}
            />
            <button type="submit" className={s.enter} aria-label={drill ? "Submit word" : "Run command"}>
              <CornerDownLeft size={16} aria-hidden />
            </button>
          </form>
        </div>

        <div className={s.quick}>
          <p className={`readout ${s.quickLabel}`} id="quick-label">
            Tap a command
          </p>
          <ul className={s.chips} aria-labelledby="quick-label">
            {quickCommands.map((q) => (
              <li key={q}>
                <button
                  type="button"
                  className={s.chip}
                  onClick={() => {
                    if (drill) finishDrill(drill, true);
                    exec(q);
                  }}
                >
                  {q}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function whoami() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const mq = (q: string) => window.matchMedia(q).matches;
  const conn = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType;
  const rows: [string, string][] = [
    ["Time zone", tz],
    ["Local time", new Date().toLocaleTimeString()],
    ["Language", navigator.language],
    ["Screen", `${screen.width} × ${screen.height} at ${window.devicePixelRatio}x`],
    ["Window", `${innerWidth} × ${innerHeight}`],
    ["Pointer", mq("(pointer: fine)") ? "fine (mouse or pen)" : "coarse (touch)"],
    ["Colour scheme", mq("(prefers-color-scheme: light)") ? "light" : "dark"],
    ["Reduced motion", mq("(prefers-reduced-motion: reduce)") ? "on" : "off"],
  ];
  if (conn) rows.push(["Connection", conn]);
  return [
    { kind: "head" as const, text: "You, as this browser sees you" },
    ...rows.map(([k, v]) => ({ kind: "out" as const, text: `${k.padEnd(15, " ")}${v}` })),
    { kind: "dim" as const, text: "Read in your browser; nothing is stored or sent." },
  ];
}

async function scan() {
  const fps = await new Promise<number>((resolve) => {
    let frames = 0;
    const start = performance.now();
    const tick = (now: number) => {
      frames++;
      if (now - start < 1000) requestAnimationFrame(tick);
      else resolve(Math.round((frames * 1000) / (now - start)));
    };
    requestAnimationFrame(tick);
  });
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
  const lcp = await new Promise<number | null>((resolve) => {
    try {
      const po = new PerformanceObserver((list) => {
        const e = list.getEntries().at(-1);
        po.disconnect();
        resolve(e ? Math.round(e.startTime) : null);
      });
      po.observe({ type: "largest-contentful-paint", buffered: true });
      setTimeout(() => {
        po.disconnect();
        resolve(null);
      }, 300);
    } catch {
      resolve(null);
    }
  });
  const rows: [string, string][] = [
    ["DOM elements", String(document.getElementsByTagName("*").length)],
    ["Frame rate", `${fps} fps`],
    ["Viewport", `${innerWidth} × ${innerHeight} at ${devicePixelRatio}x`],
    ["JS heap", mem ? `${(mem.usedJSHeapSize / 1048576).toFixed(1)} MB` : "not exposed by this browser"],
    ["DOM ready", nav ? `${Math.round(nav.domContentLoadedEventEnd)} ms` : "n/a"],
    ["Page load", nav && nav.loadEventEnd ? `${Math.round(nav.loadEventEnd)} ms` : "n/a"],
    ["Largest paint", lcp !== null ? `${lcp} ms` : "n/a"],
    ["Scroll triggers", String(document.querySelectorAll(".pin-spacer").length) + " pinned"],
  ];
  return [
    { kind: "head" as const, text: "Scan of this page, live" },
    ...rows.map(([k, v]) => ({ kind: "out" as const, text: `${k.padEnd(16, " ")}${v}` })),
  ];
}

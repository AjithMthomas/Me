"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { cases, type CaseFile } from "@/content/cases";
import { BOX_H as H, BOX_W as W, edgePath } from "@/lib/edge-path";
import { useReducedMotion } from "@/lib/hooks";
import { useHeadingReveal } from "@/lib/reveal";
import { sound } from "@/lib/sound";
import s from "./Cases.module.css";

const pad2 = (n: number) => String(n).padStart(2, "0");

export function Cases() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [showRejected, setShowRejected] = useState(false);
  const reduce = useReducedMotion();
  const c = cases[current];
  useHeadingReveal(root);

  const select = (i: number, focus = false) => {
    const n = (i + cases.length) % cases.length;
    if (n !== current) sound.play("tick");
    setCurrent(n);
    if (focus) tabs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowRight: current + 1,
      ArrowUp: current - 1,
      ArrowLeft: current - 1,
      Home: 0,
      End: cases.length - 1,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    select(map[e.key], true);
  };

  return (
    <section id="cases" ref={root} className={`sect ${s.cases}`} aria-labelledby="cases-title">
      <div className="wrap">
        <header className={s.head}>
          <h2 id="cases-title" className={`h2 ${s.title}`} data-reveal>
            Company projects, and why they&apos;re built that way
          </h2>
          <p className={`lead ${s.lead}`}>
            Each file shows the shape of the system, the constraint that shaped it, and the usual alternative it avoids.
          </p>
        </header>

        <div className={s.grid}>
          <div role="tablist" aria-label="Case files" aria-orientation="vertical" className={s.tabs} onKeyDown={onKey}>
            {cases.map((x, i) => (
              <button
                key={x.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`case-tab-${x.id}`}
                aria-selected={i === current}
                aria-controls={`case-panel-${x.id}`}
                tabIndex={i === current ? 0 : -1}
                className={s.tab}
                onClick={() => select(i)}
              >
                <span className={`readout ${s.tabNum}`}>{pad2(i + 1)}</span>
                <span className={s.tabText}>
                  <span className={s.tabName}>{x.name}</span>
                  <span className={s.tabKind}>{x.kind}</span>
                </span>
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`case-panel-${c.id}`}
            aria-labelledby={`case-tab-${c.id}`}
            className={s.panel}
            tabIndex={0}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              >
                <h3 className={`display ${s.name}`}>{c.name}</h3>
                <p className={`readout ${s.role}`}>{c.role}</p>
                <p className={s.summary}>{c.summary}</p>

                <Blueprint file={c} showRejected={showRejected} reduce={reduce} />

                <div className={s.toggleRow}>
                  <button
                    type="button"
                    className={`btn btn--ghost ${s.toggle}`}
                    aria-pressed={showRejected}
                    onClick={() => {
                      sound.play(showRejected ? "tick" : "open");
                      setShowRejected((v) => !v);
                    }}
                  >
                    {showRejected ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
                    {showRejected ? "Hide the usual alternative" : "Show the usual alternative"}
                  </button>
                  <span className={`readout ${s.swipe}`}>Swipe the diagram</span>
                </div>

                <dl className={s.log}>
                  <div className={s.logRow}>
                    <dt className="readout">Constraint</dt>
                    <dd>{c.constraint}</dd>
                  </div>
                  <div className={s.logRow}>
                    <dt className="readout">Decision</dt>
                    <dd>{c.decision}</dd>
                  </div>
                  <AnimatePresence initial={false}>
                    {showRejected && (
                      <motion.div
                        className={`${s.logRow} ${s.rejectedRow}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <dt className="readout">Alternative: {c.alternative.node.label}</dt>
                        <dd>{c.alternative.reason}</dd>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className={s.logRow}>
                    <dt className="readout">Outcome</dt>
                    <dd>{c.outcome}</dd>
                  </div>
                </dl>

                <ul className={s.tech} aria-label="Stack">
                  {c.tech.map((t) => (
                    <li key={t} className="readout">
                      {t}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Blueprint({ file, showRejected, reduce }: { file: CaseFile; showRejected: boolean; reduce: boolean }) {
  const byId = new Map(file.nodes.map((n) => [n.id, n]));
  const edges = file.edges.map(([a, b]) => ({ key: `${a}-${b}`, d: edgePath(byId.get(a)!, byId.get(b)!) }));
  const from = byId.get(file.alternative.from)!;
  const rejectedPath = edgePath(from, file.alternative.node);
  const draw = (i: number) =>
    reduce
      ? { initial: false as const }
      : {
          initial: { pathLength: 0 },
          whileInView: { pathLength: 1 },
          viewport: { once: true, amount: 0.4 },
          transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.65, 0, 0.35, 1] as const },
        };

  return (
    <figure className={`brackets ${s.blueprint}`}>
      <div className={s.scroller}>
        <svg viewBox="0 0 640 300" className={s.svg} role="img" aria-label={`System diagram: ${file.nodes.map((n) => n.label).join(", ")}`}>
          {edges.map((e, i) => (
            <g key={e.key}>
              <path d={e.d} className={s.track} />
              <motion.path d={e.d} className={s.edge} {...draw(i)} />
              {!reduce && (
                <circle r="3.2" className={s.pulse}>
                  <animateMotion dur="2.6s" repeatCount="indefinite" path={e.d} begin={`${0.9 + i * 0.45}s`} />
                </circle>
              )}
            </g>
          ))}

          {file.nodes.map((n, i) => (
            <motion.g
              key={n.id}
              initial={reduce ? false : { opacity: 0.3 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <rect x={n.x} y={n.y} width={W} height={H} rx="3" className={s.node} />
              <text x={n.x + W / 2} y={n.y + H / 2} className={s.label}>
                {n.label}
              </text>
            </motion.g>
          ))}

          <AnimatePresence>
            {showRejected && (
              <motion.g
                key="rejected"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.35 }}
              >
                <path d={rejectedPath} className={s.rejectEdge} />
                <rect
                  x={file.alternative.node.x}
                  y={file.alternative.node.y}
                  width={W}
                  height={H}
                  rx="3"
                  className={s.rejectNode}
                />
                <text x={file.alternative.node.x + W / 2} y={file.alternative.node.y + H / 2} className={s.rejectLabel}>
                  {file.alternative.node.label}
                </text>
                <line
                  x1={file.alternative.node.x + 10}
                  y1={file.alternative.node.y + H / 2}
                  x2={file.alternative.node.x + W - 10}
                  y2={file.alternative.node.y + H / 2}
                  className={s.strike}
                />
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>
    </figure>
  );
}

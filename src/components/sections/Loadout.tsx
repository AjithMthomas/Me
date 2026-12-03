"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { allSkills, skillGroups, targets } from "@/content/skills";
import { BrandIcon } from "@/components/hud/BrandIcon";
import { useMediaQuery } from "@/lib/hooks";
import { useHeadingReveal } from "@/lib/reveal";
import { sound } from "@/lib/sound";
import { wirePath, type Box } from "@/lib/wire-path";
import s from "./Loadout.module.css";

type Wire = { id: string; d: string };
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function listNames(names: string[]) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Skills grouped as on the résumé. Pick one and HUD wires run to every project it shipped in. */
export function Loadout() {
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState("Angular");
  const [preview, setPreview] = useState<string | null>(null);
  const [wires, setWires] = useState<Wire[]>([]);
  const wide = useMediaQuery("(min-width: 1024px)", true);
  useHeadingReveal(root);

  const shown = preview ?? selected;
  const skill = allSkills.find((x) => x.name === shown) ?? allSkills[0];
  const used = new Set(skill.usedIn);
  const usedNames = targets.filter((t) => used.has(t.id)).map((t) => t.name);

  const measure = useCallback(() => {
    const b = board.current;
    if (!b || !wide) {
      setWires([]);
      return;
    }
    const box = b.getBoundingClientRect();
    const chip = b.querySelector<HTMLElement>(`[data-skill="${CSS.escape(skill.name)}"]`);
    const field = b.querySelector<HTMLElement>(`.${s.groups}`);
    if (!chip || !field) return;
    // everything in the board's own coordinates
    const local = (r: DOMRect): Box => ({ left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top });
    const from = local(chip.getBoundingClientRect());
    const fieldRight = field.getBoundingClientRect().right - box.left;
    const next: Wire[] = [];
    for (const id of skill.usedIn) {
      const t = b.querySelector<HTMLElement>(`[data-target="${id}"]`);
      if (!t) continue;
      next.push({ id, d: wirePath(from, fieldRight, local(t.getBoundingClientRect())) });
    }
    setWires(next);
  }, [skill, wide]);

  useIsoLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const b = board.current;
    if (!b) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(b);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <section id="skills" ref={root} className={`sect ${s.loadout}`} aria-labelledby="skills-title">
      <div className="wrap">
        <header className={s.head}>
          <h2 id="skills-title" className={`h2 ${s.title}`} data-reveal>
            Tools, and where each one shipped
          </h2>
          <p className={`lead ${s.lead}`}>Pick a tool to see the projects it went into. No percentages, just the record.</p>
        </header>

        <div ref={board} className={s.board}>
          <svg className={s.wires} aria-hidden="true">
            {wires.map((w) => (
              <path key={`${skill.name}-${w.id}`} d={w.d} pathLength={1} className={s.wire} />
            ))}
          </svg>

          <div className={s.groups}>
            {skillGroups.map((g) => (
              <div key={g.id} className={s.group} role="group" aria-labelledby={`grp-${g.id}`}>
                <h3 id={`grp-${g.id}`} className={`readout ${s.groupLabel}`}>
                  {g.label}
                </h3>
                <ul className={s.chips}>
                  {g.skills.map((k) => (
                    <li key={k.name}>
                      <button
                        type="button"
                        className={s.chip}
                        data-skill={k.name}
                        aria-pressed={selected === k.name}
                        data-shown={shown === k.name}
                        onClick={() => {
                          sound.play("tick");
                          setSelected(k.name);
                        }}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(k.name)}
                        onPointerLeave={() => setPreview(null)}
                        onFocus={() => setPreview(k.name)}
                        onBlur={() => setPreview(null)}
                      >
                        <span className={s.tile}>
                          <BrandIcon name={k.icon} size={18} />
                        </span>
                        {k.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className={s.side}>
            <p className={s.summary} aria-live="polite">
              <strong>{skill.name}</strong>{" "}
              {usedNames.length
                ? `shipped in ${listNames(usedNames)}.`
                : "is on my résumé but not in one of these projects yet."}
            </p>
            <ul className={s.targets}>
              {targets.map((t) => (
                <li key={t.id} className={s.target} data-target={t.id} data-on={used.has(t.id)}>
                  <span className={s.node} aria-hidden="true" />
                  <span className={s.tName}>{t.name}</span>
                  <span className={`readout ${s.tDetail}`}>{t.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

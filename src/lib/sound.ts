"use client";

type Blip = "tick" | "open" | "confirm" | "error" | "boot";

let ctx: AudioContext | null = null;
let enabled: boolean | null = null;
const listeners = new Set<() => void>();

function read() {
  if (enabled === null) {
    try {
      enabled = localStorage.getItem("sound") === "on";
    } catch {
      enabled = false;
    }
  }
  return enabled;
}

function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

const shapes: Record<Blip, { f: [number, number]; d: number; type: OscillatorType; g: number }> = {
  tick: { f: [1900, 1500], d: 0.035, type: "square", g: 0.02 },
  open: { f: [520, 1240], d: 0.16, type: "triangle", g: 0.05 },
  confirm: { f: [880, 1320], d: 0.12, type: "sine", g: 0.06 },
  error: { f: [240, 120], d: 0.22, type: "sawtooth", g: 0.035 },
  boot: { f: [180, 900], d: 0.6, type: "sine", g: 0.06 },
};

export const sound = {
  isOn: () => read(),
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  set(on: boolean) {
    enabled = on;
    try {
      localStorage.setItem("sound", on ? "on" : "off");
    } catch {}
    if (on) {
      audio();
      sound.play("confirm");
    }
    listeners.forEach((l) => l());
  },
  /** Must first run inside a user gesture; browsers block audio before one. */
  play(kind: Blip) {
    if (!read()) return;
    const ac = audio();
    if (!ac) return;
    const s = shapes[kind];
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = s.type;
    osc.frequency.setValueAtTime(s.f[0], t);
    osc.frequency.exponentialRampToValueAtTime(s.f[1], t + s.d);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(s.g, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + s.d);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + s.d + 0.02);
  },
};

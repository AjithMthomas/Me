/** The console's typing drill: words a frontend developer types every day. */
export const drillWords = [
  "useEffect", "flexbox", "schema", "router", "promise", "async", "await", "deploy", "commit", "rebase",
  "query", "index", "token", "render", "hydrate", "fetch", "docker", "cache", "props", "state",
  "reducer", "migrate", "endpoint", "payload", "webhook", "cursor", "shader", "viewport", "grid", "layout",
  "suspense", "signal", "observable", "component", "template", "selector", "middleware", "serializer", "queryset", "transaction",
  "keyframes", "easing", "scroll", "pinned", "timeline", "canvas", "buffer", "uniform", "pixel", "contrast",
] as const;

export const DRILL_SECONDS = 30;

/** A small seeded generator so a drill's word order can be replayed in tests. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` words in a shuffled order; no word repeats back to back. */
export function drillSequence(seed: number, n = 80): string[] {
  const rand = mulberry32(seed);
  const out: string[] = [];
  while (out.length < n) {
    const w = drillWords[Math.floor(rand() * drillWords.length)];
    if (w !== out[out.length - 1]) out.push(w);
  }
  return out;
}

export type DrillAttempt = { word: string; typed: string };

/** Words per minute counts five characters as a word, including the space after each correct word. */
export function scoreDrill(attempts: DrillAttempt[], seconds = DRILL_SECONDS) {
  const correct = attempts.filter((a) => a.typed === a.word);
  const chars = correct.reduce((n, a) => n + a.word.length + 1, 0);
  const minutes = Math.max(seconds, 1) / 60;
  return {
    correct: correct.length,
    misses: attempts.length - correct.length,
    wpm: Math.round(chars / 5 / minutes),
    accuracy: attempts.length ? Math.round((correct.length / attempts.length) * 100) : 0,
  };
}

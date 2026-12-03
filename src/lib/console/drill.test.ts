import { describe, expect, it } from "vitest";
import { drillSequence, drillWords, scoreDrill } from "./drill";

describe("drill", () => {
  it("replays the same order for the same seed", () => {
    expect(drillSequence(42, 20)).toEqual(drillSequence(42, 20));
    expect(drillSequence(42, 20)).not.toEqual(drillSequence(43, 20));
  });

  it("only uses drill words and never repeats one back to back", () => {
    const seq = drillSequence(7, 200);
    expect(seq).toHaveLength(200);
    seq.forEach((w, i) => {
      expect(drillWords).toContain(w);
      if (i) expect(w).not.toBe(seq[i - 1]);
    });
  });

  it("scores words per minute from correct characters only", () => {
    // "render" + space = 7 chars, twice = 14 chars over 30 s → 14 / 5 / 0.5 = 5.6 → 6
    const r = scoreDrill(
      [
        { word: "render", typed: "render" },
        { word: "render", typed: "render" },
        { word: "schema", typed: "shema" },
      ],
      30,
    );
    expect(r).toEqual({ correct: 2, misses: 1, wpm: 6, accuracy: 67 });
  });

  it("handles a drill with no attempts", () => {
    expect(scoreDrill([], 30)).toEqual({ correct: 0, misses: 0, wpm: 0, accuracy: 0 });
  });
});

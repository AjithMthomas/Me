import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { freelance } from "./freelance";
import { cases } from "./cases";
import { allSkills, targets } from "./skills";
import { marks } from "./marks";
import { profile } from "./profile";

const pub = (p: string) => join(process.cwd(), "public", p);

describe("freelance content", () => {
  it("has unique ids and https links", () => {
    expect(new Set(freelance.map((s) => s.id)).size).toBe(freelance.length);
    for (const s of freelance) expect(s.url).toMatch(/^https:\/\//);
  });
  it("ships every capture it names", () => {
    for (const s of freelance) {
      for (const f of [...s.frames, s.mobile]) expect(existsSync(pub(f)), f).toBe(true);
    }
  });
});

describe("case files", () => {
  it("only draws edges between nodes that exist", () => {
    for (const c of cases) {
      const ids = new Set(c.nodes.map((n) => n.id));
      for (const [a, b] of c.edges) {
        expect(ids.has(a), `${c.id}: ${a}`).toBe(true);
        expect(ids.has(b), `${c.id}: ${b}`).toBe(true);
      }
      expect(ids.has(c.alternative.from)).toBe(true);
    }
  });
});

describe("skills", () => {
  it("map only to known projects", () => {
    const ids = new Set(targets.map((t) => t.id));
    for (const s of allSkills) for (const t of s.usedIn) expect(ids.has(t)).toBe(true);
  });
});

describe("profile and marks", () => {
  it("use the résumé's experience wording", () => {
    expect(profile.experience).toBe("4+ years building, 2+ years professional");
  });
  it("point at files that exist", () => {
    for (const f of [profile.resume, profile.intro, profile.character]) expect(existsSync(pub(f)), f).toBe(true);
  });
  it("number the marks in order as Roman numerals", () => {
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    expect(marks.map((m) => m.mark)).toEqual(roman.slice(0, marks.length));
  });
});

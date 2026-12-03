import { describe, expect, it } from "vitest";
import { complete, distance, findSite, run, suggest, tokenize } from "./commands";
import { freelance } from "@/content/freelance";

describe("tokenize", () => {
  it("splits on any whitespace and drops empties", () => {
    expect(tokenize("  open   3 ")).toEqual(["open", "3"]);
    expect(tokenize("")).toEqual([]);
  });
});

describe("run", () => {
  it("returns nothing for blank input", () => {
    expect(run("   ")).toEqual({ lines: [] });
  });

  it("is case-insensitive and resolves aliases", () => {
    expect(run("HELP").lines[0].text).toBe("Commands");
    expect(run("cv").effect).toEqual(expect.objectContaining({ type: "download" }));
    expect(run("cls").effect).toEqual({ type: "clear" });
  });

  it("suggests the nearest command for a typo", () => {
    const r = run("hepl");
    expect(r.lines[0].kind).toBe("err");
    expect(r.lines[0].text).toContain("Did you mean help?");
  });

  it("opens freelance sites by number or name", () => {
    expect(run("open 1").effect).toEqual({ type: "open", url: freelance[0].url });
    expect(run("open pura").effect).toEqual({ type: "open", url: "https://www.parsell.in/" });
    expect(run("open 99").lines[0].kind).toBe("err");
    expect(run("open").lines[0].text).toMatch(/^Usage/);
  });

  it("scrolls to sections through goto and its aliases", () => {
    expect(run("goto contact").effect).toEqual({ type: "scroll", target: "contact" });
    expect(run("cd work/").effect).toEqual({ type: "scroll", target: "work" });
    expect(run("goto marks").effect).toEqual({ type: "scroll", target: "experience" });
    expect(run("goto mars").lines[0].kind).toBe("err");
  });

  it("validates theme names", () => {
    expect(run("theme gold").effect).toEqual({ type: "theme", name: "gold" });
    expect(run("theme pink").lines[0].kind).toBe("err");
    expect(run("theme", { theme: "stealth" }).lines.some((l) => l.text.startsWith("▸ stealth"))).toBe(true);
  });

  it("filters skills and names where they shipped", () => {
    const lines = run("skills angular").lines;
    expect(lines).toHaveLength(1);
    expect(lines[0].text).toContain("Wayzon");
  });

  it("prints IST time from the given clock", () => {
    const r = run("date", { now: new Date("2026-12-03T06:30:00Z") });
    expect(r.lines[0].text).toContain("12:00");
    expect(r.lines[0].text).toContain("IST");
  });

  it("parses sound on and off only", () => {
    expect(run("sound on").effect).toEqual({ type: "sound", on: true });
    expect(run("sound loud").lines[0].kind).toBe("err");
  });
});

describe("findSite", () => {
  it("accepts zero-padded numbers and partial names", () => {
    expect(findSite("02")?.id).toBe("ullidam");
    expect(findSite("knot")?.id).toBe("knotkin");
    expect(findSite("")).toBeUndefined();
  });
});

describe("completion", () => {
  it("completes command names", () => {
    expect(complete("th")).toEqual(["theme"]);
    expect(complete("")).toContain("help");
  });
  it("completes arguments for open, goto and theme", () => {
    expect(complete("theme s")).toEqual(["theme stealth", "theme silver"]);
    expect(complete("open ul")).toEqual(["open ullidam"]);
    expect(complete("goto con")).toEqual(["goto console", "goto contact"]);
  });
  it("returns nothing for unknown commands", () => {
    expect(complete("zap x")).toEqual([]);
  });
});

describe("suggest", () => {
  it("measures edit distance", () => {
    expect(distance("kitten", "sitting")).toBe(3);
    expect(suggest("thmee")).toBe("theme");
    expect(suggest("qqqqqqq")).toBeNull();
  });
});

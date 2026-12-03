import { describe, expect, it } from "vitest";
import { wirePath, type Box } from "./wire-path";

/** Points along the path: the flat run, then the cubic, sampled. */
function points(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const [x0, y0, xe, c1x, c1y, c2x, c2y, x2, y2] = n;
  const run = Array.from({ length: 11 }, (_, i) => ({ x: x0 + ((xe - x0) * i) / 10, y: y0, curve: false }));
  const curve = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const u = 1 - t;
    return {
      x: u ** 3 * xe + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t ** 3 * x2,
      y: u ** 3 * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t ** 3 * y2,
      curve: true,
    };
  });
  return [...run, ...curve];
}

const box = (left: number, top: number, w: number, h: number): Box => ({ left, top, right: left + w, bottom: top + h });

describe("skill wires", () => {
  // a 3-row chip field 0..640 wide, chips 100 x 40; projects in a column at x 760
  const chips = [0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => box(c * 128, r * 64, 100, 40)));
  const fieldRight = 640;
  const targets = [0, 1, 2, 3, 4, 5].map((i) => box(760, i * 56 - 40, 220, 44));

  it("curve only in the band between the field and the projects", () => {
    for (const chip of chips)
      for (const t of targets)
        for (const p of points(wirePath(chip, fieldRight, t)).filter((q) => q.curve)) {
          expect(p.x).toBeGreaterThanOrEqual(fieldRight);
          expect(p.x).toBeLessThanOrEqual(t.left + 0.1);
        }
  });

  it("run along the chip's own row, so they cross no other row", () => {
    for (const chip of chips) {
      const run = points(wirePath(chip, fieldRight, targets[0])).filter((q) => !q.curve);
      const mid = (chip.top + chip.bottom) / 2;
      for (const p of run) expect(p.y).toBeCloseTo(mid, 1);
      for (const other of chips.filter((c) => c.top !== chip.top))
        for (const p of run) expect(p.y > other.top && p.y < other.bottom).toBe(false);
    }
  });

  it("start at the chip and end at the project", () => {
    const d = wirePath(chips[7], fieldRight, targets[3]);
    expect(d.startsWith(`M${chips[7].right.toFixed(1)} `)).toBe(true);
    expect(d.endsWith(`${targets[3].left.toFixed(1)} ${((targets[3].top + targets[3].bottom) / 2).toFixed(1)}`)).toBe(true);
  });
});

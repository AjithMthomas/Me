import { describe, expect, it } from "vitest";
import { cases } from "@/content/cases";
import { BOX_H, BOX_W, edgePath } from "./edge-path";

/** Points along an orthogonal path made of M, H and V commands. */
function segments(d: string) {
  const tokens = d.match(/[MHV]|-?\d+(\.\d+)?/g)!;
  let x = 0;
  let y = 0;
  const segs: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 0; i < tokens.length; ) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      x = Number(tokens[i++]);
      y = Number(tokens[i++]);
    } else if (cmd === "H") {
      const nx = Number(tokens[i++]);
      segs.push({ x1: x, y1: y, x2: nx, y2: y });
      x = nx;
    } else {
      const ny = Number(tokens[i++]);
      segs.push({ x1: x, y1: y, x2: x, y2: ny });
      y = ny;
    }
  }
  return segs;
}

const crosses = (seg: ReturnType<typeof segments>[number], n: { x: number; y: number }) => {
  const [lx, hx] = [Math.min(seg.x1, seg.x2), Math.max(seg.x1, seg.x2)];
  const [ly, hy] = [Math.min(seg.y1, seg.y2), Math.max(seg.y1, seg.y2)];
  // strictly inside the box, so touching an edge to connect is allowed
  return hx > n.x + 1 && lx < n.x + BOX_W - 1 && hy > n.y + 1 && ly < n.y + BOX_H - 1;
};

describe("edgePath", () => {
  it("joins boxes on the same row edge to edge", () => {
    expect(edgePath({ id: "a", label: "", x: 20, y: 126 }, { id: "b", label: "", x: 240, y: 126 })).toBe("M180 150 H240");
  });

  it("never draws a link through a box that is not one of its ends", () => {
    for (const c of cases) {
      const nodes = [...c.nodes, c.alternative.node];
      const byId = new Map(c.nodes.map((n) => [n.id, n]));
      const links: [typeof nodes[number], typeof nodes[number]][] = [
        ...c.edges.map(([a, b]) => [byId.get(a)!, byId.get(b)!] as [typeof nodes[number], typeof nodes[number]]),
        [byId.get(c.alternative.from)!, c.alternative.node],
      ];
      for (const [a, b] of links) {
        for (const seg of segments(edgePath(a, b))) {
          for (const n of nodes) {
            if (n === a || n === b) continue;
            expect(crosses(seg, n), `${c.id}: ${a.id}→${b.id} crosses ${n.id}`).toBe(false);
          }
        }
      }
    }
  });

  it("keeps the alternative box clear of the real ones", () => {
    for (const c of cases) {
      const r = c.alternative.node;
      for (const n of c.nodes) expect(n.x === r.x && n.y === r.y, `${c.id}: the alternative sits on ${n.id}`).toBe(false);
    }
  });
});

import type { CaseNode } from "@/content/cases";

export const BOX_W = 160;
export const BOX_H = 48;
const GUTTER = 30;

/**
 * An orthogonal route between two diagram boxes (640 x 300 grid, boxes 160 x 48).
 * Diagonal links leave by the side, turn in the column gutter and enter by the side,
 * so a line never crosses another box.
 */
export function edgePath(a: CaseNode, b: CaseNode) {
  const ay = a.y + BOX_H / 2;
  const by = b.y + BOX_H / 2;
  if (a.y === b.y) return a.x < b.x ? `M${a.x + BOX_W} ${ay} H${b.x}` : `M${a.x} ${ay} H${b.x + BOX_W}`;
  const ax = a.x + BOX_W / 2;
  if (a.x === b.x) return a.y < b.y ? `M${ax} ${a.y + BOX_H} V${b.y}` : `M${ax} ${a.y} V${b.y + BOX_H}`;
  if (a.x < b.x) {
    const gx = a.x + BOX_W + GUTTER;
    return `M${a.x + BOX_W} ${ay} H${gx} V${by} H${b.x}`;
  }
  const gx = a.x - GUTTER;
  return `M${a.x} ${ay} H${gx} V${by} H${b.x + BOX_W}`;
}

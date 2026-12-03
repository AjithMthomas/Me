/** Box edges in one coordinate space (the skills board's). */
export type Box = { left: number; top: number; right: number; bottom: number };

const f = (n: number) => n.toFixed(1);

/**
 * A wire from a skill chip to a project. It leaves the chip flat along the chip's own row and runs under the chips
 * to just past the field's right edge, then bends across the open band to the project. The bend's control points
 * stay between the field edge and the project, so the curve never crosses back into the chips.
 */
export function wirePath(chip: Box, fieldRight: number, target: Box, gap = 14): string {
  const y1 = (chip.top + chip.bottom) / 2;
  const exit = Math.max(chip.right, fieldRight + gap);
  const x2 = Math.max(target.left, exit);
  const y2 = (target.top + target.bottom) / 2;
  const half = (x2 - exit) / 2;
  return `M${f(chip.right)} ${f(y1)} H${f(exit)} C${f(exit + half)} ${f(y1)} ${f(x2 - half)} ${f(y2)} ${f(x2)} ${f(y2)}`;
}

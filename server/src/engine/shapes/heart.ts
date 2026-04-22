// Unit heart polygon, centered at (0,0), max extent ~1. Sampled from the
// classic parametric heart curve; closed ring (last point === first).
export const heart: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const n = 120;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([x, y]);
  }
  // normalize to [-1, 1]
  const maxAbs = Math.max(...pts.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)]));
  const normed = pts.map(([x, y]): [number, number] => [x / maxAbs, y / maxAbs]);
  normed.push(normed[0]);
  return normed;
})();

// Star of David traced as a single polyline (two overlapping triangles drawn
// in one continuous path — not geometrically perfect but routable as a loop).
export const davidStar: [number, number][] = (() => {
  const r = 1;
  const pts: [number, number][] = [];
  // Triangle up → triangle down, linked via shared midpoints.
  const up = [0, 120, 240].map((deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)] as [number, number];
  });
  const down = [60, 180, 300].map((deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)] as [number, number];
  });
  // Path: u0 → d0 → u1 → d1 → u2 → d2 → u0
  pts.push(up[0], down[0], up[1], down[1], up[2], down[2], up[0]);
  return pts;
})();

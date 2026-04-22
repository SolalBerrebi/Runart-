// 5-branch star, closed.
export const star: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const outer = 1;
  const inner = 0.4;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    pts.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  pts.push(pts[0]);
  return pts;
})();

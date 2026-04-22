import { PRESETS } from './shapes/index.js';

export function loadShape(name: string): [number, number][] {
  // Preset lookup for MVP. Text/SVG handlers (opentype, svg-path-parser)
  // plug in here later without changing the pipeline.
  const preset = PRESETS[name];
  if (!preset) throw new Error(`Unknown shape: ${name}`);
  return preset.map(([x, y]) => [x, y]);
}

// Polygon perimeter in the shape's unit space.
export function perimeter(poly: [number, number][]): number {
  let sum = 0;
  for (let i = 1; i < poly.length; i++) {
    const dx = poly[i][0] - poly[i - 1][0];
    const dy = poly[i][1] - poly[i - 1][1];
    sum += Math.hypot(dx, dy);
  }
  return sum;
}

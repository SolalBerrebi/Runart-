import length from '@turf/length';
import along from '@turf/along';
import { lineString } from '@turf/helpers';
import type { LngLat } from './types.js';

// Sample N points evenly along a polyline (by geodesic length).
// `spacingM` controls density; keep ~150 m for a good similarity/routing
// trade-off. `closed` appends the first point at the end so the router
// produces a loop — set to false for open paths like spelled-out text.
export function sampleAlong(line: LngLat[], spacingM = 150, closed = true): LngLat[] {
  const ls = lineString(line);
  const totalKm = length(ls, { units: 'kilometers' });
  const totalM = totalKm * 1000;
  const n = Math.max(8, Math.floor(totalM / spacingM));
  const out: LngLat[] = [];
  const steps = closed ? n : n + 1;
  for (let i = 0; i < steps; i++) {
    const km = (i / n) * totalKm;
    const p = along(ls, km, { units: 'kilometers' });
    out.push(p.geometry.coordinates as LngLat);
  }
  if (closed) out.push(out[0]);
  return out;
}

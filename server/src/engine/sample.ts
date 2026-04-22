import length from '@turf/length';
import along from '@turf/along';
import { lineString } from '@turf/helpers';
import type { LngLat } from './types.js';

// Sample N points evenly along a closed polyline (by geodesic length).
// `spacingM` controls density; keep ~150 m for a good similarity/routing
// trade-off.
export function sampleAlong(line: LngLat[], spacingM = 150): LngLat[] {
  const ls = lineString(line);
  const totalKm = length(ls, { units: 'kilometers' });
  const totalM = totalKm * 1000;
  const n = Math.max(8, Math.floor(totalM / spacingM));
  const out: LngLat[] = [];
  for (let i = 0; i < n; i++) {
    const km = (i / n) * totalKm;
    const p = along(ls, km, { units: 'kilometers' });
    out.push(p.geometry.coordinates as LngLat);
  }
  out.push(out[0]); // close
  return out;
}

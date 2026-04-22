import distance from '@turf/distance';
import length from '@turf/length';
import along from '@turf/along';
import { point, lineString } from '@turf/helpers';
import type { LngLat } from './types.js';

// Resample a polyline to exactly N points equally spaced by arc length.
function resample(line: LngLat[], n: number): LngLat[] {
  const ls = lineString(line);
  const totalKm = length(ls, { units: 'kilometers' });
  const out: LngLat[] = [];
  for (let i = 0; i < n; i++) {
    const p = along(ls, (i / (n - 1)) * totalKm, { units: 'kilometers' });
    out.push(p.geometry.coordinates as LngLat);
  }
  return out;
}

// Discrete Fréchet distance between two equal-length sequences (meters).
function discreteFrechet(a: LngLat[], b: LngLat[]): number {
  const n = a.length;
  const m = b.length;
  const ca: number[][] = Array.from({ length: n }, () => Array(m).fill(-1));
  const d = (i: number, j: number) =>
    distance(point(a[i]), point(b[j]), { units: 'meters' });

  const c = (i: number, j: number): number => {
    if (ca[i][j] > -1) return ca[i][j];
    if (i === 0 && j === 0) ca[i][j] = d(0, 0);
    else if (i > 0 && j === 0) ca[i][j] = Math.max(c(i - 1, 0), d(i, 0));
    else if (i === 0 && j > 0) ca[i][j] = Math.max(c(0, j - 1), d(0, j));
    else
      ca[i][j] = Math.max(
        Math.min(c(i - 1, j), c(i - 1, j - 1), c(i, j - 1)),
        d(i, j),
      );
    return ca[i][j];
  };
  return c(n - 1, m - 1);
}

export interface ScoreBreakdown {
  score: number;           // [0, 1]
  frechetM: number;        // raw Fréchet distance in meters
  lengthRatio: number;     // routed / target
}

// Composite similarity score. Normalised against the ideal's bounding box
// diagonal: a Fréchet distance equal to the diagonal → 0; zero → 1.
export function scoreMatch(
  ideal: LngLat[],
  routed: LngLat[],
  targetKm: number,
): ScoreBreakdown {
  const n = 64;
  const a = resample(ideal, n);
  const b = resample(routed, n);
  const frechetM = discreteFrechet(a, b);

  const lats = ideal.map((p) => p[1]);
  const lngs = ideal.map((p) => p[0]);
  const diag = distance(
    point([Math.min(...lngs), Math.min(...lats)]),
    point([Math.max(...lngs), Math.max(...lats)]),
    { units: 'meters' },
  );

  const shapeScore = Math.max(0, 1 - frechetM / Math.max(diag, 1));
  const routedKm = length(lineString(routed), { units: 'kilometers' });
  const lengthRatio = routedKm / targetKm;
  const lengthScore = Math.max(0, 1 - Math.abs(lengthRatio - 1));
  const score = 0.75 * shapeScore + 0.25 * lengthScore;

  return { score, frechetM, lengthRatio };
}

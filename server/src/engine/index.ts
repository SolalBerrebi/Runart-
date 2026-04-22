import length from '@turf/length';
import { lineString } from '@turf/helpers';
import { loadShape, perimeter } from './shape.js';
import { projectShape, scaleForTargetKm, scaleToFitZone } from './project.js';
import { sampleAlong } from './sample.js';
import { snapToGraph } from './snap.js';
import { routeThrough } from './route.js';
import { scoreMatch } from './score.js';
import { toGpx } from './gpx.js';
import type { GenerateParams, GenerateResult, RoutingProvider } from './types.js';

// Orchestrator: pure function over the algorithmic pipeline.
// External I/O (HTTP, DB, file) stays outside — providers are injected.
export async function generate(
  params: GenerateParams,
  provider: RoutingProvider,
): Promise<GenerateResult> {
  const { unit, closed } = loadShape(params.shape);
  const zone = params.zone;

  // Pick the unit→meter scale. Three cases, in order of priority:
  //   1. Explicit `targetKm` — use it directly.
  //   2. Text + `letterHeightKm` — each unit of y == letterHeightKm.
  //   3. Fallback — fit the shape inside the zone's radius.
  let scaleM: number;
  if (params.targetKm && params.targetKm > 0) {
    scaleM = scaleForTargetKm(unit, params.targetKm);
  } else if (params.shape.type === 'text' && params.letterHeightKm) {
    scaleM = params.letterHeightKm * 1000;
  } else {
    scaleM = scaleToFitZone(unit, Math.max(zone.radiusKm, 0.1));
  }

  const ideal = projectShape(unit, zone.center, scaleM, params.rotationDeg ?? 0);
  const sampled = sampleAlong(ideal, 150, closed);
  const snapped = await snapToGraph(sampled, params.mode, provider);
  const routed = await routeThrough(snapped, params.mode, provider);

  const targetKm = params.targetKm ?? (perimeter(unit) * scaleM) / 1000;
  const { score } = scoreMatch(ideal, routed, targetKm);
  const distanceKm = length(lineString(routed), { units: 'kilometers' });
  const label = params.shape.type === 'text' ? params.shape.text : params.shape.name;
  const gpx = toGpx(routed, `Runart ${label}`);
  return { ideal, routed, distanceKm, score, gpx, closed };
}

// Try a handful of rotations in parallel and keep the best.
// Cheap quality bump; bounded so the latency stays predictable.
export async function generateWithRetries(
  params: GenerateParams,
  provider: RoutingProvider,
  rotations = [0, 45, 90, 135],
): Promise<GenerateResult> {
  const results = await Promise.all(
    rotations.map((deg) => generate({ ...params, rotationDeg: deg }, provider)),
  );
  return results.reduce((best, r) => (r.score > best.score ? r : best));
}

// Routed distance is always longer than the ideal perimeter because roads
// impose detours. Only rescale for preset loops where the user picked a
// target distance — for text the letter height is the authoritative size.
export async function generateWithRescaling(
  params: GenerateParams,
  provider: RoutingProvider,
): Promise<GenerateResult> {
  if (!params.targetKm) {
    return generateWithRetries(params, provider);
  }
  const userTargetKm = params.targetKm;
  let scaleKm = params.targetKm;
  let result = await generateWithRetries({ ...params, targetKm: scaleKm }, provider);

  for (let iter = 0; iter < 2; iter++) {
    const ratio = result.distanceKm / userTargetKm;
    if (Math.abs(ratio - 1) < 0.1) break;
    scaleKm = scaleKm / ratio;
    result = await generateWithRetries({ ...params, targetKm: scaleKm }, provider);
  }

  const { score } = scoreMatch(result.ideal, result.routed, userTargetKm);
  return { ...result, score };
}

import length from '@turf/length';
import { lineString } from '@turf/helpers';
import { loadShape } from './shape.js';
import { projectShape } from './project.js';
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
  const unit = loadShape(params.shape);
  const ideal = projectShape(unit, params.center, params.targetKm, params.rotationDeg ?? 0);
  const sampled = sampleAlong(ideal, 150);
  const snapped = await snapToGraph(sampled, params.mode, provider);
  const routed = await routeThrough(snapped, params.mode, provider);
  const { score } = scoreMatch(ideal, routed, params.targetKm);
  const distanceKm = length(lineString(routed), { units: 'kilometers' });
  const gpx = toGpx(routed, `Runart ${params.shape}`);
  return { ideal, routed, distanceKm, score, gpx };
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
// impose detours. We scale the *input* shape down by the observed ratio and
// re-run until the real distance is within 10% of the user's target.
// Capped at 2 extra iterations to keep latency and provider quota sane.
export async function generateWithRescaling(
  params: GenerateParams,
  provider: RoutingProvider,
): Promise<GenerateResult> {
  const userTargetKm = params.targetKm;
  let scaleKm = params.targetKm;
  let result = await generateWithRetries({ ...params, targetKm: scaleKm }, provider);

  for (let iter = 0; iter < 2; iter++) {
    const ratio = result.distanceKm / userTargetKm;
    if (Math.abs(ratio - 1) < 0.1) break;
    scaleKm = scaleKm / ratio;
    result = await generateWithRetries({ ...params, targetKm: scaleKm }, provider);
  }

  // Re-score against the user's true target so the length penalty reflects
  // what the user actually sees, not the internal scaled value.
  const { score } = scoreMatch(result.ideal, result.routed, userTargetKm);
  return { ...result, score };
}

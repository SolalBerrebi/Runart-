import type { LngLat, RoutingProvider, TravelMode } from './types.js';

// Build a real, routable polyline that visits (approximately) the given
// waypoints. The provider decides between map-matching (dense waypoints) and
// pairwise directions (sparse).
export async function routeThrough(
  waypoints: LngLat[],
  mode: TravelMode,
  provider: RoutingProvider,
): Promise<LngLat[]> {
  if (waypoints.length < 2) throw new Error('Need at least 2 waypoints');
  return provider.route(waypoints, mode);
}

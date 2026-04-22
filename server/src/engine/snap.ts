import type { LngLat, RoutingProvider, TravelMode } from './types.js';

// Mapbox Map Matching API performs snapping implicitly as part of matching,
// so in practice we delegate directly. This wrapper exists to keep the
// pipeline readable and to let a future OSRM provider do explicit snapping.
export async function snapToGraph(
  points: LngLat[],
  mode: TravelMode,
  provider: RoutingProvider,
): Promise<LngLat[]> {
  return provider.match(points, mode);
}

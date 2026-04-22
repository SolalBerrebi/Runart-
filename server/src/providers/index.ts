import type { RoutingProvider } from '../engine/types.js';
import { mapboxProvider } from './mapbox.js';
import { osrmProvider } from './osrm.js';

// Pick the provider based on what's configured. OSRM public demo has no
// auth → perfect default for prototyping. Mapbox kicks in as soon as a
// token exists (better quality + Map Matching semantics).
export function pickProvider(): RoutingProvider {
  const token = process.env.MAPBOX_TOKEN;
  if (token && !token.startsWith('pk.xxx')) return mapboxProvider(token);
  return osrmProvider();
}

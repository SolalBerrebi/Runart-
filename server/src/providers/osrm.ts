import { request } from 'undici';
import type { LngLat, RoutingProvider, TravelMode } from '../engine/types.js';

// OSRM public demo hosts. No signup, "fair use". Different profiles live on
// different hosts on the OSM demo servers.
const HOSTS: Record<TravelMode, string> = {
  cycling: 'https://routing.openstreetmap.de/routed-bike',
  walking: 'https://routing.openstreetmap.de/routed-foot',
  running: 'https://routing.openstreetmap.de/routed-foot',
};

// /match caps at 100 coords per call; chunk with a 1-point overlap so the
// resulting polyline is continuous.
const MATCH_CHUNK = 95;
const DIRECTIONS_CHUNK = 95;
const OVERLAP = 1;

export function osrmProvider(baseUrls: Partial<Record<TravelMode, string>> = {}): RoutingProvider {
  const host = (m: TravelMode) => baseUrls[m] ?? HOSTS[m];

  return {
    async match(points, mode) {
      const out: LngLat[] = [];
      for (let i = 0; i < points.length; i += MATCH_CHUNK - OVERLAP) {
        const chunk = points.slice(i, i + MATCH_CHUNK);
        if (chunk.length < 2) break;
        const coords = chunk.map((p) => p.join(',')).join(';');
        // Generous 50 m radius: the sampled contour usually isn't exactly on
        // a road, so we give the matcher room to snap.
        const radiuses = chunk.map(() => '50').join(';');
        const url =
          `${host(mode)}/match/v1/driving/${coords}` +
          `?geometries=geojson&overview=full&radiuses=${radiuses}&tidy=true`;
        const res = await request(url);
        const body = (await res.body.json()) as any;
        const seg = body?.matchings?.[0]?.geometry?.coordinates as LngLat[] | undefined;
        if (!seg?.length) continue;
        if (out.length) seg.shift();
        out.push(...seg);
      }
      return out.length ? out : points;
    },

    async route(waypoints, mode) {
      const out: LngLat[] = [];
      for (let i = 0; i < waypoints.length - 1; i += DIRECTIONS_CHUNK - OVERLAP) {
        const chunk = waypoints.slice(i, i + DIRECTIONS_CHUNK);
        if (chunk.length < 2) break;
        const coords = chunk.map((p) => p.join(',')).join(';');
        const url =
          `${host(mode)}/route/v1/driving/${coords}` +
          `?geometries=geojson&overview=full&continue_straight=false`;
        const res = await request(url);
        const body = (await res.body.json()) as any;
        const seg = body?.routes?.[0]?.geometry?.coordinates as LngLat[] | undefined;
        if (!seg?.length) continue;
        if (out.length) seg.shift();
        out.push(...seg);
      }
      return out;
    },
  };
}

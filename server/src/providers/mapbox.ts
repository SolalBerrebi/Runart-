import { request } from 'undici';
import type { LngLat, RoutingProvider, TravelMode } from '../engine/types.js';

const MODE_PROFILE: Record<TravelMode, string> = {
  walking: 'walking',
  running: 'walking',   // Mapbox has no "running" profile; walking is the closest
  cycling: 'cycling',
};

// Map Matching is capped at 100 coords/request — chunk with a small overlap
// so chunks join cleanly.
const MATCH_CHUNK = 95;
const CHUNK_OVERLAP = 1;

export function mapboxProvider(token: string): RoutingProvider {
  if (!token) throw new Error('MAPBOX_TOKEN is required');

  return {
    async match(points, mode) {
      const profile = MODE_PROFILE[mode];
      const out: LngLat[] = [];
      for (let i = 0; i < points.length; i += MATCH_CHUNK - CHUNK_OVERLAP) {
        const chunk = points.slice(i, i + MATCH_CHUNK);
        if (chunk.length < 2) break;
        const coords = chunk.map((p) => p.join(',')).join(';');
        const url =
          `https://api.mapbox.com/matching/v5/mapbox/${profile}/${coords}` +
          `?geometries=geojson&overview=full&tidy=true&access_token=${token}`;
        const res = await request(url);
        const body = (await res.body.json()) as any;
        if (!body.matchings?.length) continue;
        const seg = body.matchings[0].geometry.coordinates as LngLat[];
        if (out.length && seg.length) seg.shift();
        out.push(...seg);
      }
      return out.length ? out : points;
    },

    async route(waypoints, mode) {
      // Directions caps at 25 waypoints/call; chunk and concatenate.
      const profile = MODE_PROFILE[mode];
      const out: LngLat[] = [];
      const CHUNK = 24;
      for (let i = 0; i < waypoints.length - 1; i += CHUNK - 1) {
        const chunk = waypoints.slice(i, i + CHUNK);
        if (chunk.length < 2) break;
        const coords = chunk.map((p) => p.join(',')).join(';');
        const url =
          `https://api.mapbox.com/directions/v5/mapbox/${profile}/${coords}` +
          `?geometries=geojson&overview=full&access_token=${token}`;
        const res = await request(url);
        const body = (await res.body.json()) as any;
        if (!body.routes?.length) continue;
        const seg = body.routes[0].geometry.coordinates as LngLat[];
        if (out.length && seg.length) seg.shift();
        out.push(...seg);
      }
      return out;
    },
  };
}

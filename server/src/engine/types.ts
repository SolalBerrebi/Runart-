export type LngLat = [number, number];

export type TravelMode = 'running' | 'cycling' | 'walking';

export type ShapeInput =
  | { type: 'preset'; name: string }
  | { type: 'text'; text: string };

export interface Zone {
  center: { lat: number; lng: number };
  radiusKm: number;
}

export interface GenerateParams {
  shape: ShapeInput;
  zone: Zone;
  // Target total route length. Optional for text, where the natural size is
  // driven by `letterHeightKm` instead.
  targetKm?: number;
  letterHeightKm?: number;
  mode: TravelMode;
  rotationDeg?: number;
  seed?: number;
}

export interface GenerateResult {
  ideal: LngLat[];
  routed: LngLat[];
  distanceKm: number;
  score: number;
  gpx: string;
  // Path kind: closed loop (preset) or open stroke (text word).
  closed: boolean;
}

export interface RoutingProvider {
  match(points: LngLat[], mode: TravelMode): Promise<LngLat[]>;
  route(waypoints: LngLat[], mode: TravelMode): Promise<LngLat[]>;
}

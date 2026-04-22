export type LngLat = [number, number];

export type TravelMode = 'running' | 'cycling' | 'walking';

export interface GenerateParams {
  shape: string;
  center: { lat: number; lng: number };
  targetKm: number;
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
}

export interface RoutingProvider {
  match(points: LngLat[], mode: TravelMode): Promise<LngLat[]>;
  route(waypoints: LngLat[], mode: TravelMode): Promise<LngLat[]>;
}

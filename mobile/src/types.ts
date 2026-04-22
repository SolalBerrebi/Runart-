export type LngLat = [number, number];
export type TravelMode = 'running' | 'cycling' | 'walking';

export interface GenerateParams {
  shape: string;
  center: { lat: number; lng: number };
  targetKm: number;
  mode: TravelMode;
}

export interface GenerateResult {
  ideal: LngLat[];
  routed: LngLat[];
  distanceKm: number;
  score: number;
  gpx: string;
}

export type RootStackParamList = {
  Home: undefined;
  Preview: { params: GenerateParams };
};

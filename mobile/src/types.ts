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
  targetKm?: number;
  letterHeightKm?: number;
  mode: TravelMode;
}

export interface GenerateResult {
  ideal: LngLat[];
  routed: LngLat[];
  distanceKm: number;
  score: number;
  gpx: string;
  closed: boolean;
}

export type RootStackParamList = {
  Home: undefined;
  ZonePicker: { initial?: Zone };
  Preview: { params: GenerateParams };
};

import type { LngLat } from './types.js';
import { perimeter } from './shape.js';

const EARTH_R_M = 6378137;

// Scale a unit-space polygon so its perimeter matches `targetKm`, rotate it,
// then project onto lng/lat using a local equirectangular approximation
// around `center`. Accurate enough for <20 km routes.
export function projectShape(
  unitPoly: [number, number][],
  center: { lat: number; lng: number },
  targetKm: number,
  rotationDeg = 0,
): LngLat[] {
  const targetM = targetKm * 1000;
  const scaleM = targetM / perimeter(unitPoly);
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const latRad = (center.lat * Math.PI) / 180;
  const mPerDegLat = (Math.PI * EARTH_R_M) / 180;
  const mPerDegLng = mPerDegLat * Math.cos(latRad);

  return unitPoly.map(([x, y]) => {
    const xr = (x * cos - y * sin) * scaleM;
    const yr = (x * sin + y * cos) * scaleM;
    const lng = center.lng + xr / mPerDegLng;
    const lat = center.lat + yr / mPerDegLat;
    return [lng, lat] as LngLat;
  });
}

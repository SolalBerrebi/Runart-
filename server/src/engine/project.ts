import type { LngLat } from './types.js';
import { perimeter } from './shape.js';

const EARTH_R_M = 6378137;

// Project a unit-space polyline onto lng/lat around `center`.
// `scaleM` is the unit-to-meter factor. Rotation is applied in unit space
// around the polyline's centroid so the shape stays centered after rotation.
export function projectShape(
  unitPoly: [number, number][],
  center: { lat: number; lng: number },
  scaleM: number,
  rotationDeg = 0,
): LngLat[] {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const latRad = (center.lat * Math.PI) / 180;
  const mPerDegLat = (Math.PI * EARTH_R_M) / 180;
  const mPerDegLng = mPerDegLat * Math.cos(latRad);

  // Centroid of the unit polyline so we rotate around it and center it on
  // the zone — critical for text (letters start at x=0 otherwise).
  let cx = 0;
  let cy = 0;
  for (const [x, y] of unitPoly) {
    cx += x;
    cy += y;
  }
  cx /= unitPoly.length;
  cy /= unitPoly.length;

  return unitPoly.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const xr = (dx * cos - dy * sin) * scaleM;
    const yr = (dx * sin + dy * cos) * scaleM;
    const lng = center.lng + xr / mPerDegLng;
    const lat = center.lat + yr / mPerDegLat;
    return [lng, lat] as LngLat;
  });
}

// Helper: pick a scale so the polyline's total length matches `targetKm`.
export function scaleForTargetKm(unitPoly: [number, number][], targetKm: number): number {
  return (targetKm * 1000) / perimeter(unitPoly);
}

// Helper: fit the unit polyline inside a circle of radius `radiusKm` by
// matching the longest extent from centroid. Used to make sure text stays
// inside the user-selected zone.
export function scaleToFitZone(unitPoly: [number, number][], radiusKm: number): number {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of unitPoly) {
    cx += x;
    cy += y;
  }
  cx /= unitPoly.length;
  cy /= unitPoly.length;

  let maxR = 0;
  for (const [x, y] of unitPoly) {
    const r = Math.hypot(x - cx, y - cy);
    if (r > maxR) maxR = r;
  }
  if (maxR === 0) return 0;
  return (radiusKm * 1000) / maxR;
}

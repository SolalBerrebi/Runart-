import { PRESETS } from './shapes/index.js';
import { textToPolyline } from './shapes/strokeFont.js';
import type { ShapeInput } from './types.js';

export interface LoadedShape {
  unit: [number, number][];
  closed: boolean;
}

export function loadShape(input: ShapeInput): LoadedShape {
  if (input.type === 'preset') {
    const preset = PRESETS[input.name];
    if (!preset) throw new Error(`Unknown preset: ${input.name}`);
    return { unit: preset.map(([x, y]) => [x, y]), closed: true };
  }
  if (input.type === 'text') {
    return { unit: textToPolyline(input.text), closed: false };
  }
  throw new Error(`Unsupported shape type`);
}

// Polyline length in the shape's unit space (open path; no wrap-around).
export function perimeter(poly: [number, number][]): number {
  let sum = 0;
  for (let i = 1; i < poly.length; i++) {
    const dx = poly[i][0] - poly[i - 1][0];
    const dy = poly[i][1] - poly[i - 1][1];
    sum += Math.hypot(dx, dy);
  }
  return sum;
}

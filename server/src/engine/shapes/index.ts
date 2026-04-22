import { heart } from './heart.js';
import { star } from './star.js';
import { davidStar } from './davidStar.js';

export const PRESETS: Record<string, [number, number][]> = {
  heart,
  star,
  david_star: davidStar,
};

export function listPresets(): string[] {
  return Object.keys(PRESETS);
}

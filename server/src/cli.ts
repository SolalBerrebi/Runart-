import 'dotenv/config';
import { writeFileSync } from 'node:fs';
import { generateWithRescaling } from './engine/index.js';
import { pickProvider } from './providers/index.js';
import type { GenerateParams } from './engine/types.js';

// Usage (preset):
//   npm run cli -- --shape heart --lat 48.8566 --lng 2.3522 --radius 2 --km 6 --mode running
// Usage (text):
//   npm run cli -- --text HELLO --lat 48.8566 --lng 2.3522 --radius 3 --letterKm 0.8
//
// Outputs:
//   out.geojson  → paste at https://geojson.io to preview the trace
//   out.gpx      → open at https://gpx.studio or import into Strava

function arg(name: string, def?: string): string {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) {
    if (def !== undefined) return def;
    throw new Error(`Missing --${name}`);
  }
  return process.argv[i + 1];
}

function optional(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

async function main() {
  const text = optional('text');
  const km = optional('km');
  const letterKm = optional('letterKm');

  const params: GenerateParams = {
    shape: text
      ? { type: 'text', text }
      : { type: 'preset', name: arg('shape', 'heart') },
    zone: {
      center: { lat: Number(arg('lat', '48.8566')), lng: Number(arg('lng', '2.3522')) },
      radiusKm: Number(arg('radius', '2')),
    },
    targetKm: km ? Number(km) : undefined,
    letterHeightKm: letterKm ? Number(letterKm) : undefined,
    mode: arg('mode', 'running') as GenerateParams['mode'],
  };
  const provider = pickProvider();
  const result = await generateWithRescaling(params, provider);

  const fc = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { role: 'ideal' },
        geometry: { type: 'LineString', coordinates: result.ideal },
      },
      {
        type: 'Feature',
        properties: { role: 'routed' },
        geometry: { type: 'LineString', coordinates: result.routed },
      },
    ],
  };

  writeFileSync('out.geojson', JSON.stringify(fc, null, 2));
  writeFileSync('out.gpx', result.gpx);
  console.log(
    `✓ ${result.distanceKm.toFixed(2)} km | score ${(result.score * 100).toFixed(0)}%`,
  );
  console.log('  wrote out.geojson (preview on geojson.io) + out.gpx');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

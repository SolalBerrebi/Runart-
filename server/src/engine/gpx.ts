import type { LngLat } from './types.js';

// Minimal, Strava/Garmin-friendly GPX 1.1 export.
export function toGpx(line: LngLat[], name = 'Runart route'): string {
  const now = new Date().toISOString();
  const pts = line
    .map(([lng, lat]) => `    <trkpt lat="${lat}" lon="${lng}"></trkpt>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Runart" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata><name>${escape(name)}</name><time>${now}</time></metadata>
  <trk><name>${escape(name)}</name><trkseg>
${pts}
  </trkseg></trk>
</gpx>`;
}

function escape(s: string): string {
  return s.replace(/[<>&"']/g, (c) =>
    ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!,
  );
}

# Runart

Generate running / cycling / walking routes whose GPS trace forms a shape,
letter, or symbol — visible on Strava.

## Monorepo layout

```
runart/
├── server/          Fastify API + route-generation engine
│   ├── src/
│   │   ├── index.ts              Fastify bootstrap
│   │   ├── routes/               HTTP controllers (thin)
│   │   │   └── generate.ts       POST /generate
│   │   ├── engine/               Pure algorithm (no I/O)
│   │   │   ├── index.ts          Orchestrator
│   │   │   ├── types.ts          Shared types
│   │   │   ├── shape.ts          Preset / text → polygon
│   │   │   ├── project.ts        Local equirectangular projection
│   │   │   ├── sample.ts         Waypoint sampling along contour
│   │   │   ├── snap.ts           Snap waypoints to road graph
│   │   │   ├── route.ts          Route between waypoints
│   │   │   ├── score.ts          Fréchet similarity
│   │   │   ├── gpx.ts            GPX export
│   │   │   └── shapes/           Preset SVG paths
│   │   └── providers/            External adapters
│   │       └── mapbox.ts         Mapbox Directions + Map Matching
│   └── package.json
│
└── mobile/          React Native + Expo app
    ├── App.tsx
    ├── app.json
    ├── src/
    │   ├── types.ts
    │   ├── screens/              Home / Preview / Result
    │   ├── components/           ShapePicker, DistanceSlider, MapPreview
    │   └── services/             api, location, gpx share
    └── package.json
```

## Quick start

No Mapbox account? The server defaults to the **OSRM public demo** — zero
signup — so you can run it as-is.

```bash
# Server
cd server && npm install
npm run dev                 # API on :3000, preview UI at /
# or test the pipeline without the mobile app:
npm run cli -- --shape heart --lat 48.8566 --lng 2.3522 --km 6 --mode running
# → writes out.geojson (paste on geojson.io) and out.gpx (gpx.studio / Strava)

# Mobile (in another shell)
cd mobile && npm install
npx expo start
```

Open `http://localhost:3000/` (or the Codespaces-forwarded URL) in any
browser — phone included — for a form + live Leaflet map preview with GPX
download.

To switch to Mapbox (better quality, Map Matching proper), copy
`.env.example` → `.env` and set `MAPBOX_TOKEN`.

## Testing without a local machine

- **GitHub Codespaces** (60 h/month free) — full VS Code + terminal in the
  browser from this repo. Run `npm run cli` directly.
- **geojson.io** — paste `out.geojson` to visualise the ideal vs routed trace.
- **gpx.studio** — preview the GPX before importing into Strava / Garmin.
- **Expo Snack** — quick RN tweaks without a local Expo install.

## Core pipeline

```
Input → ShapeLib → Projector → Sampler → Snapper → Router → Scorer → GPX
```

See `server/src/engine/index.ts` for the orchestrator and each sibling
module for the stage it owns.

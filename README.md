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

```bash
# Server
cd server && npm install && cp .env.example .env
# Fill MAPBOX_TOKEN
npm run dev

# Mobile (in another shell)
cd mobile && npm install
npx expo start
```

## Core pipeline

```
Input → ShapeLib → Projector → Sampler → Snapper → Router → Scorer → GPX
```

See `server/src/engine/index.ts` for the orchestrator and each sibling
module for the stage it owns.

import Mapbox, { MapView, ShapeSource, LineLayer, Camera } from '@rnmapbox/maps';
import { StyleSheet, View } from 'react-native';
import type { LngLat } from '../types';

// Ideal shape (dashed) overlaid on the routed polyline (solid).
// Camera fits the routed bounds when available; falls back to `center`.
// Token is set in App.tsx.
export function MapPreview({
  ideal,
  routed,
  center,
}: {
  ideal: LngLat[];
  routed: LngLat[];
  center: { lat: number; lng: number };
}) {
  const idealGeo = {
    type: 'Feature' as const,
    geometry: { type: 'LineString' as const, coordinates: ideal },
    properties: {},
  };
  const routedGeo = {
    type: 'Feature' as const,
    geometry: { type: 'LineString' as const, coordinates: routed },
    properties: {},
  };

  const bounds = boundsOf(routed.length ? routed : ideal);

  return (
    <View style={styles.container}>
      <MapView style={StyleSheet.absoluteFill} styleURL={Mapbox.StyleURL.Street}>
        {bounds ? (
          <Camera
            defaultSettings={{
              bounds: { ne: bounds.ne, sw: bounds.sw, paddingLeft: 30, paddingRight: 30, paddingTop: 30, paddingBottom: 30 },
            }}
          />
        ) : (
          <Camera centerCoordinate={[center.lng, center.lat]} zoomLevel={13} />
        )}
        <ShapeSource id="ideal" shape={idealGeo}>
          <LineLayer
            id="idealLine"
            style={{ lineColor: '#888', lineWidth: 2, lineDasharray: [2, 2] }}
          />
        </ShapeSource>
        <ShapeSource id="routed" shape={routedGeo}>
          <LineLayer id="routedLine" style={{ lineColor: '#ff5a5f', lineWidth: 4 }} />
        </ShapeSource>
      </MapView>
    </View>
  );
}

function boundsOf(coords: LngLat[]): { ne: [number, number]; sw: [number, number] } | null {
  if (!coords.length) return null;
  let minLng = coords[0][0];
  let maxLng = coords[0][0];
  let minLat = coords[0][1];
  let maxLat = coords[0][1];
  for (const [lng, lat] of coords) {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return { ne: [maxLng, maxLat], sw: [minLng, minLat] };
}

const styles = StyleSheet.create({
  container: { flex: 1, borderRadius: 12, overflow: 'hidden' },
});

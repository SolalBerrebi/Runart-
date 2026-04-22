import Mapbox, { MapView, ShapeSource, LineLayer, Camera } from '@rnmapbox/maps';
import { StyleSheet, View } from 'react-native';
import type { LngLat } from '../types';

// Ideal forme (dashed) overlaid on the routed polyline (solid).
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

  return (
    <View style={styles.container}>
      <MapView style={StyleSheet.absoluteFill} styleURL={Mapbox.StyleURL.Street}>
        <Camera centerCoordinate={[center.lng, center.lat]} zoomLevel={13} />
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

const styles = StyleSheet.create({
  container: { flex: 1, borderRadius: 12, overflow: 'hidden' },
});

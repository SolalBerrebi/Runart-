import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Mapbox, {
  Camera,
  LineLayer,
  MapView,
  PointAnnotation,
  ShapeSource,
} from '@rnmapbox/maps';
import { getCurrentPosition } from '../services/location';
import { useRunartStore } from '../store';
import type { RootStackParamList } from '../types';

const EARTH_R_M = 6378137;
const CIRCLE_STEPS = 64;

// Approximate circle as a GeoJSON polygon so we can render it with the
// existing LineLayer/ShapeSource stack (no extra plugins needed).
function circlePolygon(
  center: { lat: number; lng: number },
  radiusKm: number,
): [number, number][] {
  const r = radiusKm * 1000;
  const latRad = (center.lat * Math.PI) / 180;
  const mPerDegLat = (Math.PI * EARTH_R_M) / 180;
  const mPerDegLng = mPerDegLat * Math.cos(latRad);
  const pts: [number, number][] = [];
  for (let i = 0; i <= CIRCLE_STEPS; i++) {
    const t = (i / CIRCLE_STEPS) * Math.PI * 2;
    const dx = Math.cos(t) * r;
    const dy = Math.sin(t) * r;
    pts.push([center.lng + dx / mPerDegLng, center.lat + dy / mPerDegLat]);
  }
  return pts;
}

const RADIUS_OPTIONS = [0.5, 1, 2, 3, 5, 8];

export function ZonePickerScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'ZonePicker'>) {
  const existingZone = useRunartStore((s) => s.zone);
  const setZone = useRunartStore((s) => s.setZone);
  const initial = route.params?.initial ?? existingZone;

  const [center, setCenter] = useState<{ lat: number; lng: number }>(
    initial?.center ?? { lat: 48.8566, lng: 2.3522 },
  );
  const [radiusKm, setRadiusKm] = useState<number>(initial?.radiusKm ?? 2);
  const [locating, setLocating] = useState(false);
  const cameraRef = useRef<Camera>(null);

  useEffect(() => {
    if (initial) return;
    // No zone yet → try GPS, fall back silently to the default.
    (async () => {
      try {
        setLocating(true);
        const p = await getCurrentPosition();
        setCenter(p);
        cameraRef.current?.setCamera({
          centerCoordinate: [p.lng, p.lat],
          zoomLevel: 13,
          animationDuration: 400,
        });
      } catch {
        /* keep default */
      } finally {
        setLocating(false);
      }
    })();
  }, []);

  const circleFeature = useMemo(
    () => ({
      type: 'Feature' as const,
      geometry: {
        type: 'LineString' as const,
        coordinates: circlePolygon(center, radiusKm),
      },
      properties: {},
    }),
    [center, radiusKm],
  );

  async function useMyLocation() {
    try {
      setLocating(true);
      const p = await getCurrentPosition();
      setCenter(p);
      cameraRef.current?.setCamera({
        centerCoordinate: [p.lng, p.lat],
        zoomLevel: 13,
        animationDuration: 400,
      });
    } catch (e) {
      Alert.alert('Location error', (e as Error).message);
    } finally {
      setLocating(false);
    }
  }

  function confirm() {
    setZone({ center, radiusKm });
    navigation.goBack();
  }

  return (
    <View style={styles.root}>
      <View style={styles.mapWrap}>
        <MapView
          style={StyleSheet.absoluteFill}
          styleURL={Mapbox.StyleURL.Street}
          onPress={(e) => {
            const [lng, lat] = e.geometry.coordinates as [number, number];
            setCenter({ lat, lng });
          }}
        >
          <Camera
            ref={cameraRef}
            defaultSettings={{ centerCoordinate: [center.lng, center.lat], zoomLevel: 13 }}
          />
          <ShapeSource id="zone-circle" shape={circleFeature}>
            <LineLayer
              id="zone-ring"
              style={{ lineColor: '#ff5a5f', lineWidth: 2, lineDasharray: [2, 2] }}
            />
          </ShapeSource>
          <PointAnnotation
            id="zone-center"
            coordinate={[center.lng, center.lat]}
            draggable
            onDragEnd={(e) => {
              const [lng, lat] = e.geometry.coordinates as [number, number];
              setCenter({ lat, lng });
            }}
          >
            <View style={styles.pin} />
          </PointAnnotation>
        </MapView>
      </View>

      <View style={styles.panel}>
        <Text style={styles.hint}>
          Tap the map or drag the pin to move the zone centre.
        </Text>
        <Text style={styles.label}>Radius: {radiusKm} km</Text>
        <View style={styles.row}>
          {RADIUS_OPTIONS.map((km) => (
            <Pressable
              key={km}
              onPress={() => setRadiusKm(km)}
              style={[styles.chip, radiusKm === km && styles.chipActive]}
            >
              <Text style={radiusKm === km ? styles.chipLabelActive : styles.chipLabel}>
                {km} km
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.actions}>
          <Pressable
            style={[styles.cta, styles.secondary]}
            onPress={useMyLocation}
            disabled={locating}
          >
            <Text style={styles.ctaLabelDark}>
              {locating ? 'Locating…' : 'Use my GPS'}
            </Text>
          </Pressable>
          <Pressable style={styles.cta} onPress={confirm}>
            <Text style={styles.ctaLabel}>Confirm zone</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  mapWrap: { flex: 1 },
  pin: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ff5a5f',
    borderWidth: 3,
    borderColor: '#fff',
  },
  panel: { padding: 14, gap: 10, borderTopWidth: 1, borderColor: '#eee' },
  hint: { fontSize: 12, color: '#666' },
  label: { fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  chipActive: { backgroundColor: '#111', borderColor: '#111' },
  chipLabel: { color: '#333' },
  chipLabelActive: { color: '#fff', fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  cta: {
    flex: 1,
    backgroundColor: '#ff5a5f',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondary: { backgroundColor: '#eee' },
  ctaLabel: { color: '#fff', fontWeight: '700' },
  ctaLabelDark: { color: '#111', fontWeight: '700' },
});

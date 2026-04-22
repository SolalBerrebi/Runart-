import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MapPreview } from '../components/MapPreview';
import { generateRoute } from '../services/api';
import { shareGpx } from '../services/gpxShare';
import type { GenerateResult, RootStackParamList } from '../types';

export function PreviewScreen({ route }: NativeStackScreenProps<RootStackParamList, 'Preview'>) {
  const { params } = route.params;
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const label =
    params.shape.type === 'text' ? `“${params.shape.text}”` : params.shape.name;

  async function run() {
    setResult(null);
    setError(null);
    try {
      setResult(await generateRoute(params));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    run();
  }, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>{error}</Text>
        <Pressable style={styles.cta} onPress={run}>
          <Text style={styles.ctaLabel}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (!result) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={{ marginTop: 12 }}>Drawing {label}…</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.map}>
        <MapPreview ideal={result.ideal} routed={result.routed} center={params.zone.center} />
      </View>
      <View style={styles.stats}>
        <Stat label="Distance" value={`${result.distanceKm.toFixed(1)} km`} />
        <Stat label="Match score" value={`${Math.round(result.score * 100)}%`} />
        <Stat label="Path" value={result.closed ? 'Loop' : 'One-way'} />
      </View>
      <View style={styles.actions}>
        <Pressable style={[styles.cta, styles.secondary]} onPress={run}>
          <Text style={styles.ctaLabelDark}>Regenerate</Text>
        </Pressable>
        <Pressable
          style={styles.cta}
          onPress={() =>
            shareGpx(result.gpx).catch((e) => Alert.alert('Share error', e.message))
          }
        >
          <Text style={styles.ctaLabel}>Export GPX</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  err: { color: '#c00', marginBottom: 16 },
  map: { flex: 1, margin: 12 },
  stats: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8 },
  statLabel: { color: '#777', fontSize: 12 },
  statValue: { fontSize: 18, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8, padding: 16 },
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

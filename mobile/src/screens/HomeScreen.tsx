import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ShapePicker } from '../components/ShapePicker';
import { DistanceSlider } from '../components/DistanceSlider';
import { ModePicker } from '../components/ModePicker';
import { getCurrentPosition } from '../services/location';
import type { RootStackParamList, TravelMode } from '../types';

export function HomeScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Home'>) {
  const [shape, setShape] = useState('heart');
  const [km, setKm] = useState(8);
  const [mode, setMode] = useState<TravelMode>('running');
  const [busy, setBusy] = useState(false);

  async function start() {
    try {
      setBusy(true);
      const center = await getCurrentPosition();
      navigation.navigate('Preview', {
        params: { shape, center, targetKm: km, mode },
      });
    } catch (e) {
      Alert.alert('Location error', (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <Text style={styles.h1}>Runart</Text>
      <Text style={styles.p}>Generate a route that draws a shape on Strava.</Text>

      <Text style={styles.label}>Shape</Text>
      <ShapePicker value={shape} onChange={setShape} />

      <Text style={styles.label}>Distance</Text>
      <DistanceSlider value={km} onChange={setKm} />

      <Text style={styles.label}>Mode</Text>
      <ModePicker value={mode} onChange={setMode} />

      <Pressable style={styles.cta} onPress={start} disabled={busy}>
        <Text style={styles.ctaLabel}>{busy ? 'Locating…' : 'Generate'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 20, gap: 12, backgroundColor: '#fff' },
  h1: { fontSize: 32, fontWeight: '800', marginTop: 16 },
  p: { color: '#555', marginBottom: 8 },
  label: { fontWeight: '600', marginTop: 8 },
  cta: {
    marginTop: 24,
    backgroundColor: '#ff5a5f',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  ctaLabel: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

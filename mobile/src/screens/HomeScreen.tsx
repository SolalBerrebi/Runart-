import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ShapePicker } from '../components/ShapePicker';
import { DistanceSlider } from '../components/DistanceSlider';
import { LetterHeightSlider } from '../components/LetterHeightSlider';
import { ModePicker } from '../components/ModePicker';
import { useRunartStore } from '../store';
import type { GenerateParams, RootStackParamList } from '../types';

export function HomeScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Home'>) {
  const {
    shape,
    zone,
    targetKm,
    letterHeightKm,
    mode,
    setShape,
    setTargetKm,
    setLetterHeightKm,
    setMode,
  } = useRunartStore();

  const isText = shape.type === 'text';
  const zoneLabel = zone
    ? `${zone.center.lat.toFixed(4)}, ${zone.center.lng.toFixed(4)} · ${zone.radiusKm} km`
    : 'Pick a zone on the map';

  function start() {
    if (!zone) {
      Alert.alert('Zone missing', 'Pick a zone on the map first.');
      return;
    }
    if (isText && !shape.text.trim()) {
      Alert.alert('Word missing', 'Type at least one letter.');
      return;
    }
    const params: GenerateParams = {
      shape: isText
        ? { type: 'text', text: shape.text.trim() }
        : { type: 'preset', name: shape.type === 'preset' ? shape.name : 'heart' },
      zone,
      mode,
      ...(isText ? { letterHeightKm } : { targetKm }),
    };
    navigation.navigate('Preview', { params });
  }

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <Text style={styles.h1}>Runart</Text>
      <Text style={styles.p}>Generate a route that draws a shape or a word on Strava.</Text>

      <Text style={styles.label}>Zone</Text>
      <Pressable style={styles.zoneCta} onPress={() => navigation.navigate('ZonePicker', {})}>
        <Text style={styles.zoneCtaTitle}>
          {zone ? 'Change zone' : 'Choose on map'}
        </Text>
        <Text style={styles.zoneCtaSub}>{zoneLabel}</Text>
      </Pressable>

      <Text style={styles.label}>Shape</Text>
      <ShapePicker value={shape} onChange={setShape} />

      {isText ? (
        <>
          <Text style={styles.label}>Letter height</Text>
          <LetterHeightSlider value={letterHeightKm} onChange={setLetterHeightKm} />
          <Text style={styles.hint}>
            Each letter is drawn this tall. Long words ⇒ longer runs.
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.label}>Distance</Text>
          <DistanceSlider value={targetKm} onChange={setTargetKm} />
        </>
      )}

      <Text style={styles.label}>Mode</Text>
      <ModePicker value={mode} onChange={setMode} />

      <Pressable style={styles.cta} onPress={start}>
        <Text style={styles.ctaLabel}>Generate</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 20, gap: 12, backgroundColor: '#fff', paddingBottom: 40 },
  h1: { fontSize: 32, fontWeight: '800', marginTop: 16 },
  p: { color: '#555', marginBottom: 8 },
  label: { fontWeight: '600', marginTop: 8 },
  hint: { fontSize: 12, color: '#777' },
  zoneCta: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fafafa',
  },
  zoneCtaTitle: { fontWeight: '700', fontSize: 15 },
  zoneCtaSub: { color: '#666', marginTop: 2, fontSize: 13 },
  cta: {
    marginTop: 24,
    backgroundColor: '#ff5a5f',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  ctaLabel: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

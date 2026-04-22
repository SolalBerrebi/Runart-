import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { TravelMode } from '../types';

const MODES: { id: TravelMode; label: string }[] = [
  { id: 'running', label: 'Run' },
  { id: 'cycling', label: 'Bike' },
  { id: 'walking', label: 'Walk' },
];

export function ModePicker({
  value,
  onChange,
}: {
  value: TravelMode;
  onChange: (m: TravelMode) => void;
}) {
  return (
    <View style={styles.row}>
      {MODES.map((m) => (
        <Pressable
          key={m.id}
          onPress={() => onChange(m.id)}
          style={[styles.chip, value === m.id && styles.chipActive]}
        >
          <Text style={value === m.id ? styles.labelActive : styles.label}>{m.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  chipActive: { backgroundColor: '#111', borderColor: '#111' },
  label: { color: '#333' },
  labelActive: { color: '#fff', fontWeight: '600' },
});

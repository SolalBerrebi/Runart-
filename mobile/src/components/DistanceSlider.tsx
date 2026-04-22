import { Pressable, StyleSheet, Text, View } from 'react-native';

// Discrete distance picker — keeps the first pass zero-dependency.
// Swap for a real slider (@react-native-community/slider) when needed.
const OPTIONS = [3, 5, 8, 10, 15, 20, 30, 50];

export function DistanceSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (km: number) => void;
}) {
  return (
    <View style={styles.row}>
      {OPTIONS.map((km) => (
        <Pressable
          key={km}
          onPress={() => onChange(km)}
          style={[styles.chip, value === km && styles.chipActive]}
        >
          <Text style={value === km ? styles.labelActive : styles.label}>{km} km</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  chipActive: { backgroundColor: '#111', borderColor: '#111' },
  label: { color: '#333' },
  labelActive: { color: '#fff', fontWeight: '600' },
});

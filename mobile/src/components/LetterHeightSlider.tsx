import { Pressable, StyleSheet, Text, View } from 'react-native';

const OPTIONS = [0.3, 0.5, 0.8, 1.2, 2, 3];

export function LetterHeightSlider({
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

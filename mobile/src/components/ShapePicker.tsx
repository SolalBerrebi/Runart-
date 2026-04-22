import { Pressable, StyleSheet, Text, View } from 'react-native';

const SHAPES = [
  { id: 'heart', label: 'Heart' },
  { id: 'star', label: 'Star' },
  { id: 'david_star', label: 'Star of David' },
];

export function ShapePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <View style={styles.row}>
      {SHAPES.map((s) => (
        <Pressable
          key={s.id}
          onPress={() => onChange(s.id)}
          style={[styles.chip, value === s.id && styles.chipActive]}
        >
          <Text style={value === s.id ? styles.labelActive : styles.label}>{s.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  chipActive: { backgroundColor: '#111', borderColor: '#111' },
  label: { color: '#333' },
  labelActive: { color: '#fff', fontWeight: '600' },
});

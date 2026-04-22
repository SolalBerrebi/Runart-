import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ShapeInput } from '../types';

const PRESETS = [
  { id: 'heart', label: 'Heart' },
  { id: 'star', label: 'Star' },
  { id: 'david_star', label: 'Star of David' },
];

export function ShapePicker({
  value,
  onChange,
}: {
  value: ShapeInput;
  onChange: (s: ShapeInput) => void;
}) {
  const isText = value.type === 'text';

  return (
    <View style={styles.wrap}>
      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, !isText && styles.tabActive]}
          onPress={() => onChange({ type: 'preset', name: 'heart' })}
        >
          <Text style={!isText ? styles.tabLabelActive : styles.tabLabel}>Preset</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, isText && styles.tabActive]}
          onPress={() => onChange({ type: 'text', text: '' })}
        >
          <Text style={isText ? styles.tabLabelActive : styles.tabLabel}>Word(s)</Text>
        </Pressable>
      </View>

      {!isText ? (
        <View style={styles.row}>
          {PRESETS.map((p) => {
            const selected = value.type === 'preset' && value.name === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => onChange({ type: 'preset', name: p.id })}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={selected ? styles.labelActive : styles.label}>{p.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <TextInput
          value={value.type === 'text' ? value.text : ''}
          onChangeText={(t) => onChange({ type: 'text', text: t })}
          placeholder="e.g. LOVE or MARATHON"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={40}
          style={styles.input}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  tabs: { flexDirection: 'row', backgroundColor: '#eee', borderRadius: 8, padding: 2 },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  tabActive: { backgroundColor: '#fff' },
  tabLabel: { color: '#666', fontWeight: '500' },
  tabLabelActive: { color: '#111', fontWeight: '700' },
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
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 18,
    letterSpacing: 2,
  },
});

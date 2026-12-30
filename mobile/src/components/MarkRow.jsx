import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme.js';
import { LargeBubble } from './Bubble.jsx';
import { T } from './Text.jsx';

// One line to tap: a large circle and a name.
export function MarkRow({ name, detail, isDone, onToggle, isFirst }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={isDone}
      accessibilityLabel={detail ? `${name}, ${detail}` : name}
      onPress={onToggle}
      style={[styles.row, !isFirst && styles.line]}
    >
      <LargeBubble isFilled={isDone} />
      <View style={styles.text}>
        <T kind="medium">{name}</T>
        {detail && <T kind="small">{detail}</T>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingVertical: 8 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  text: { flex: 1 },
});

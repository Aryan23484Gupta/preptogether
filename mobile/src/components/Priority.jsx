import { StyleSheet, View } from 'react-native';
import { colors, fonts } from '../theme.js';
import { T } from './Text.jsx';

const levels = { high: [3, 'High priority'], medium: [2, 'Medium priority'], low: [1, 'Low priority'] };

// Three small bars, so the level never depends on a colour.
export function Priority({ level, color }) {
  const [count, label] = levels[level];
  const tone = color ?? (level === 'high' ? colors.ink : colors.softInk);
  return (
    <View style={styles.line}>
      <View style={styles.bars}>
        {[1, 2, 3].map((n) => <View key={n} style={{ width: 4, height: 3 + n * 3, borderRadius: 2, backgroundColor: tone, opacity: n <= count ? 1 : 0.25 }} />)}
      </View>
      <T kind="small" color={tone} style={level === 'high' && { fontFamily: fonts.bold }}>{label}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
});

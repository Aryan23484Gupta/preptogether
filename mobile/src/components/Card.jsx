import { StyleSheet, View } from 'react-native';
import { colors, shadow } from '../theme.js';
import { T } from './Text.jsx';

export function Card({ title, aside, children, style }) {
  return (
    <View style={[styles.card, style]}>
      {title && (
        <View style={styles.head}>
          <T kind="h2" style={styles.title}>{title}</T>
          {aside && <T kind="muted">{aside}</T>}
        </View>
      )}
      {children}
    </View>
  );
}

export const Row = ({ style, ...rest }) => <View style={[styles.row, style]} {...rest} />;

const styles = StyleSheet.create({
  card: { gap: 12, padding: 16, paddingVertical: 20, borderRadius: 20, backgroundColor: colors.card, ...shadow },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
});

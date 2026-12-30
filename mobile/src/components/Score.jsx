import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { percent } from '../context/progress.js';
import { whoColor, whoTint } from '../theme.js';
import { T } from './Text.jsx';

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

export function Score({ who, name, count, total }) {
  const color = whoColor[who];
  return (
    <View style={styles.score} accessible accessibilityLabel={`${name}: ${percent(count, total)} percent, ${count} of ${total} topics`}>
      <T kind="bold" color={color} style={styles.center}>{name}</T>
      <View style={styles.ring}>
        <Svg width={124} height={124} viewBox="0 0 120 120" style={styles.svg}>
          <Circle cx="60" cy="60" r={RADIUS} fill="none" stroke={whoTint[who]} strokeWidth={11} />
          {count > 0 && (
            <Circle
              cx="60" cy="60" r={RADIUS} fill="none" stroke={color} strokeWidth={11} strokeLinecap="round"
              strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - count / total)} transform="rotate(-90 60 60)"
            />
          )}
        </Svg>
        <T kind="h1" color={color}>{percent(count, total)}%</T>
      </View>
      <T kind="small">{count} of {total} topics</T>
    </View>
  );
}

const styles = StyleSheet.create({
  score: { flex: 1, alignItems: 'center', gap: 6 },
  ring: { width: 124, height: 124, alignItems: 'center', justifyContent: 'center' },
  svg: { position: 'absolute' },
  center: { textAlign: 'center' },
});

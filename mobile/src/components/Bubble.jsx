import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, fonts, whoColor } from '../theme.js';
import { T } from './Text.jsx';

// The OMR circle. Blue is always me, orange is always my partner, filled means done.
export function Bubble({ who = 'me', isFilled = false, size = 12 }) {
  const color = whoColor[who];
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: size > 16 ? 2 : 1.5, borderColor: color, backgroundColor: isFilled ? color : 'transparent' }}
    />
  );
}

// The large circle to tap. The fill grows from the middle, like a pen filling the circle.
export function LargeBubble({ isFilled, label }) {
  const fill = useRef(new Animated.Value(isFilled ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(fill, { toValue: isFilled ? 1 : 0, duration: 160, useNativeDriver: true }).start();
  }, [fill, isFilled]);
  return (
    <View style={styles.large}>
      {label !== undefined && <T style={styles.label}>{label}</T>}
      <Animated.View style={[styles.fill, { transform: [{ scale: fill }] }]} />
    </View>
  );
}

// One circle for each topic of a step.
export function BubbleRow({ topics, done, who, size = 11, align = 'flex-start', label }) {
  return (
    <View accessible={Boolean(label)} accessibilityLabel={label} style={[styles.row, { justifyContent: align }]}>
      {topics.map((topic) => <Bubble key={topic.id} who={who} size={size} isFilled={done.has(topic.id)} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  large: { width: 34, height: 34, borderRadius: 17, borderWidth: 2.5, borderColor: colors.me, alignItems: 'center', justifyContent: 'center' },
  label: { color: colors.me, fontFamily: fonts.title, fontSize: 15, lineHeight: 20 },
  fill: { position: 'absolute', width: 34, height: 34, borderRadius: 17, backgroundColor: colors.me },
  row: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
});

import { useEffect, useRef } from 'react';
import { Animated, Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import logo from '../../assets/icon.png';
import { Button } from '../components/Button.jsx';
import { T } from '../components/Text.jsx';
import { useStudy } from '../context/StudyContext.jsx';
import { colors, shadow, whoColor } from '../theme.js';

// The first screen for everyone who is not logged in.
export default function Welcome() {
  const { hasAccount } = useStudy();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
    >
      <View style={styles.brand}>
        <Image source={logo} style={styles.logo} accessible={false} />
        <T kind="h2">PrepTogether</T>
      </View>
      <SampleSheet />
      <View style={styles.texts}>
        <T kind="h1" style={styles.title}>Prepare for your exam together</T>
        <T kind="muted" style={styles.lead}>Study the full syllabus in the right order. You and a friend see each other’s progress.</T>
      </View>
      <View style={styles.actions}>
        <Button kind={hasAccount ? 'main' : 'quiet'} to="/signin" style={styles.action}>Log in</Button>
        <Button kind={hasAccount ? 'quiet' : 'main'} to="/signup" style={styles.action}>Register</Button>
      </View>
    </ScrollView>
  );
}

const ROWS = [[8, 6], [7, 7], [5, 3], [2, 4], [0, 1], [0, 0]];
const STEPS = ROWS.length * 8;

// A small answer sheet of two students. It fills once, circle by circle.
function SampleSheet() {
  const time = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(time, { toValue: STEPS + 6, duration: 2600, delay: 300, useNativeDriver: true }).start();
  }, [time]);

  return (
    <View style={styles.sheet} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.row}>
        <T kind="bold" color={colors.me} style={styles.side}>You</T>
        <T kind="bold" color={colors.partner} style={styles.side}>Your friend</T>
      </View>
      {ROWS.map((counts, row) => (
        <View key={row} style={styles.row}>
          <View style={[styles.edge, { left: -20 }]} />
          {counts.map((count, side) => {
            const color = whoColor[side === 0 ? 'me' : 'partner'];
            return (
              <View key={side} style={[styles.side, styles.bubbles]}>
                {Array.from({ length: 8 }, (_, index) => {
                  const start = row * 8 + index + side * 3;
                  const scale = time.interpolate({ inputRange: [start, start + 3], outputRange: [0, 1], extrapolate: 'clamp' });
                  return (
                    <View key={index} style={[styles.bubble, { borderColor: color }]}>
                      {index < count && <Animated.View style={[styles.fill, { backgroundColor: color, transform: [{ scale }] }]} />}
                    </View>
                  );
                })}
              </View>
            );
          })}
          <View style={[styles.edge, { right: -20 }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  content: { flexGrow: 1, justifyContent: 'space-between', gap: 28, paddingHorizontal: 20, width: '100%', maxWidth: 520, alignSelf: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 44, height: 44, borderRadius: 11 },
  sheet: { gap: 10, padding: 20, borderRadius: 24, backgroundColor: colors.card, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  side: { flex: 1 },
  bubbles: { flexDirection: 'row', justifyContent: 'space-between' },
  bubble: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
  fill: { position: 'absolute', top: -1.5, left: -1.5, width: 14, height: 14, borderRadius: 7 },
  edge: { position: 'absolute', width: 8, height: 5, backgroundColor: colors.ink },
  texts: { gap: 10 },
  title: { fontSize: 38, lineHeight: 43 },
  lead: { fontSize: 18, lineHeight: 27 },
  actions: { flexDirection: 'row', gap: 12 },
  action: { flex: 1, minHeight: 56, borderRadius: 28 },
});

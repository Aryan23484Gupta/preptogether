import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme.js';
import { T } from './Text.jsx';

// `to` opens a screen. Without it, `onPress` runs.
export function Button({ kind = 'main', to, onPress, isBusy = false, children, style, ...rest }) {
  return (
    <Pressable
      accessibilityRole={to ? 'link' : 'button'}
      aria-busy={isBusy}
      disabled={isBusy}
      onPress={to ? () => router.push(to) : onPress}
      style={({ pressed }) => [styles.button, styles[kind], (pressed || isBusy) && styles.pressed, style]}
      {...rest}
    >
      <T style={[styles.label, labels[kind]]}>{children}</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start', alignItems: 'center', justifyContent: 'center',
    minHeight: 48, paddingHorizontal: 20, paddingVertical: 8,
    borderWidth: 2, borderColor: 'transparent', borderRadius: 24,
  },
  pressed: { opacity: 0.6 },
  label: { fontFamily: fonts.bold, lineHeight: 22, textAlign: 'center' },
  main: { backgroundColor: colors.me },
  partner: { backgroundColor: colors.partner, paddingHorizontal: 14 },
  danger: { backgroundColor: colors.ink },
  quiet: { backgroundColor: colors.card, borderColor: colors.empty },
  light: { backgroundColor: '#FFFFFF' },
  outlineLight: { borderColor: 'rgba(255,255,255,0.7)' },
  link: { paddingHorizontal: 0 },
});

const white = { color: '#FFFFFF' };
const labels = {
  main: white,
  partner: white,
  danger: white,
  outlineLight: white,
  light: { color: colors.me },
  link: { color: colors.me, textDecorationLine: 'underline' },
};

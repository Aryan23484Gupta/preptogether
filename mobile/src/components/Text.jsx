import { StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme.js';

// All text of the app. `kind` sets the size and the font.
export function T({ kind = 'body', color, style, ...rest }) {
  const isHeading = kind === 'h1' || kind === 'h2';
  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[styles.base, styles[kind], color && { color }, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { color: colors.ink, fontFamily: fonts.body, fontSize: 17, lineHeight: 25 },
  body: {},
  h1: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 38 },
  h2: { fontFamily: fonts.title, fontSize: 21, lineHeight: 26 },
  h3: { fontFamily: fonts.title, fontSize: 18, lineHeight: 23 },
  medium: { fontFamily: fonts.medium },
  bold: { fontFamily: fonts.bold },
  muted: { color: colors.softInk },
  small: { color: colors.softInk, fontSize: 15, lineHeight: 21 },
  smallBold: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21 },
});

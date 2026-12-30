import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, fonts } from '../theme.js';
import { T } from './Text.jsx';

export function Field({ label, hint, style, ...input }) {
  const [hasFocus, setHasFocus] = useState(false);
  return (
    <View style={styles.field}>
      <T kind="medium">{label}</T>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={colors.softInk}
        onFocus={() => setHasFocus(true)}
        onBlur={() => setHasFocus(false)}
        style={[styles.input, hasFocus && styles.focus, style]}
        {...input}
      />
      {hint && <T kind="small">{hint}</T>}
    </View>
  );
}

// `isNew` makes the phone offer a new password instead of the saved one.
export function PasswordField({ isNew = false, isShown = false, ...rest }) {
  return (
    <Field
      secureTextEntry={!isShown}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete={isNew ? 'new-password' : 'current-password'}
      {...rest}
    />
  );
}

export function Check({ label, isOn, onChange }) {
  return (
    <Pressable accessibilityRole="checkbox" aria-checked={isOn} onPress={() => onChange(!isOn)} style={styles.check}>
      <View style={[styles.box, isOn && styles.boxOn]}>{isOn && <T kind="smallBold" color="#FFFFFF">✓</T>}</View>
      <T kind="medium">{label}</T>
    </Pressable>
  );
}

export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <View style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <T kind="medium" color={colors.error}>{children}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: {
    minHeight: 50, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 2, borderColor: colors.empty, borderRadius: 14,
    backgroundColor: '#FFFFFF', color: colors.ink, fontFamily: fonts.body, fontSize: 17,
  },
  focus: { borderColor: colors.me },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.empty, alignItems: 'center', justifyContent: 'center' },
  boxOn: { borderColor: colors.me, backgroundColor: colors.me },
  error: { paddingHorizontal: 14, paddingVertical: 10, borderWidth: 2, borderColor: colors.error, borderRadius: 8, backgroundColor: colors.errorTint },
});

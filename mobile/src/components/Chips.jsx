import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors } from '../theme.js';
import { T } from './Text.jsx';

// A row of choices where one is active. It scrolls sideways. `isLight` is for a blue background.
export function Chips({ options, value, onChange, isLight = false }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} style={styles.out} keyboardShouldPersistTaps="handled">
      {options.map((option) => {
        const isActive = option.id === value;
        const active = isLight ? styles.activeLight : styles.active;
        const ink = isLight ? (isActive ? colors.me : '#FFFFFF') : isActive ? '#FFFFFF' : colors.ink;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            aria-selected={isActive}
            onPress={() => onChange(option.id)}
            style={[styles.chip, isLight && styles.light, isActive && active]}
          >
            <T kind="medium" color={ink}>{option.label}</T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  out: { marginHorizontal: -16, flexGrow: 0 },
  row: { gap: 8, paddingHorizontal: 16 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderWidth: 1.5, borderColor: colors.empty, borderRadius: 22, backgroundColor: colors.card },
  active: { borderColor: colors.ink, backgroundColor: colors.ink },
  light: { borderColor: 'rgba(255,255,255,0.55)', backgroundColor: 'transparent' },
  activeLight: { borderColor: '#FFFFFF', backgroundColor: '#FFFFFF' },
});

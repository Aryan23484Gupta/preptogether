import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { formatDate, toDay } from '../context/days.js';
import { colors } from '../theme.js';
import { T } from './Text.jsx';

const toDate = (day) => new Date(`${day}T12:00:00`);

// Opens the calendar of the phone. Days are written as YYYY-MM-DD.
export function DateField({ label, value, min, max, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View style={styles.field}>
      <T kind="medium">{label}</T>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value ? formatDate(value) : 'not chosen'}`} onPress={() => setIsOpen(!isOpen)} style={styles.input}>
        <T color={value ? colors.ink : colors.softInk}>{value ? formatDate(value) : 'Choose a date'}</T>
      </Pressable>
      {isOpen && (
        <DateTimePicker
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          value={toDate(value ?? min)}
          minimumDate={toDate(min)}
          maximumDate={toDate(max)}
          onValueChange={(event, date) => {
            setIsOpen(false);
            onChange(toDay(date));
          }}
          onDismiss={() => setIsOpen(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: { minHeight: 50, justifyContent: 'center', paddingHorizontal: 14, borderWidth: 2, borderColor: colors.empty, borderRadius: 14, backgroundColor: '#FFFFFF' },
});

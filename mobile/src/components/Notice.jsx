import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';
import { T } from './Text.jsx';

const SHOWN_MS = 8000;

export function Notice() {
  const { notice, clearNotice } = useStudy();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(clearNotice, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [notice, clearNotice]);

  if (!notice) return null;
  return (
    <View style={[styles.area, { bottom: insets.bottom + 76 }]} pointerEvents="box-none">
      <View style={[styles.notice, notice.kind === 'error' && styles.error]} accessibilityLiveRegion="polite">
        <T kind="medium" color="#FFFFFF" style={styles.text}>{notice.text}</T>
        {notice.undo && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              notice.undo();
              clearNotice();
            }}
            style={styles.close}
          >
            <T kind="bold" color="#FFFFFF">Undo</T>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={clearNotice} style={styles.close}><T kind="bold" color="#FFFFFF">Close</T></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 12, maxWidth: 520, padding: 8, paddingLeft: 16, borderRadius: 16, backgroundColor: colors.ink },
  error: { backgroundColor: colors.error },
  text: { flexShrink: 1 },
  close: { minHeight: 44, minWidth: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)' },
});

import * as Updates from 'expo-updates';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme.js';
import { Button } from './Button.jsx';
import { T } from './Text.jsx';

// The phone downloads a new version by itself. This card lets the student start it now.
// Without a tap, the new version starts the next time the app is opened.
export function UpdateBar() {
  const { isUpdatePending } = Updates.useUpdates();
  const [hasFailed, setHasFailed] = useState(false);
  if (!isUpdatePending) return null;
  return (
    <View style={styles.bar} accessibilityLiveRegion="polite">
      <View style={styles.text}>
        <T kind="h3" color="#FFFFFF">A new version is ready</T>
        <T kind="small" color="#FFFFFF">{hasFailed ? 'Close the app and open it again.' : 'It takes a few seconds.'}</T>
      </View>
      <Button kind="light" onPress={() => Updates.reloadAsync().catch(() => setHasFailed(true))}>Update</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingLeft: 16, borderRadius: 20, backgroundColor: colors.ink },
  text: { flex: 1 },
});

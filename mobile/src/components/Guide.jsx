import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { TAB_BAR_HEIGHT, tabs } from './tabs.js';
import { T } from './Text.jsx';

// Shows each tab to a new student, one after another. It can be skipped at any time.
export function Guide() {
  const { closeGuide } = useStudy();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const tab = tabs[index];
  const isLast = index === tabs.length - 1;

  // The screen behind the guide is always the tab that it talks about.
  useEffect(() => {
    router.navigate(tab.href);
  }, [tab.href]);

  const finish = () => {
    closeGuide();
    router.navigate('/');
  };

  return (
    <Modal transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={finish}>
      <View style={styles.shade}>
        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.head}>
            <View style={styles.icon}><Icon name={tab.icon} color={colors.me} /></View>
            <T kind="h2" style={styles.title}>{tab.title}</T>
            <T kind="muted">{index + 1} of {tabs.length}</T>
          </View>
          <T accessibilityLiveRegion="polite">{tab.guide}</T>
          <View style={styles.actions}>
            {!isLast && <Button kind="link" onPress={finish} style={styles.skip}>Skip the guide</Button>}
            {index > 0 && <Button kind="quiet" onPress={() => setIndex(index - 1)} style={styles.button}>Back</Button>}
            <Button onPress={() => (isLast ? finish() : setIndex(index + 1))}>{isLast ? 'Start studying' : 'Next'}</Button>
          </View>
          <View style={[styles.arrowLine, { left: `${(index + 0.5) * (100 / tabs.length)}%` }]}><View style={styles.arrow} /></View>
        </View>
      </View>
      {/* The tab bar stays light, so the student sees which tab the guide means. */}
      <View style={{ height: TAB_BAR_HEIGHT + insets.bottom }} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, justifyContent: 'flex-end', paddingBottom: 14, backgroundColor: 'rgba(25,29,58,0.6)' },
  card: { gap: 14, marginHorizontal: 12, padding: 20, borderRadius: 24, backgroundColor: colors.card },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.meTint },
  title: { flex: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 10 },
  skip: { marginRight: 'auto' },
  button: { paddingHorizontal: 16 },
  arrowLine: { position: 'absolute', bottom: -8, width: 0, alignItems: 'center' },
  arrow: { width: 18, height: 18, borderRadius: 3, backgroundColor: colors.card, transform: [{ rotate: '45deg' }] },
});

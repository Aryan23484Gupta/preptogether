import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import logo from '../../assets/icon.png';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';
import { Icon } from './Icon.jsx';
import { T } from './Text.jsx';

// The frame of every screen. Pull down to get the newest progress.
export function Page({ title, lead, hasLogo = false, hasBack = false, hasAccountLink = false, children }) {
  const { status, refresh, isOnline } = useStudy();
  const insets = useSafeAreaInsets();
  const [isPulling, setIsPulling] = useState(false);
  const isSignedIn = status === 'ready';

  const pull = async () => {
    setIsPulling(true);
    await refresh();
    setIsPulling(false);
  };
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <KeyboardAvoidingView style={styles.fill} behavior="padding">
      {isSignedIn && !isOnline && (
        <View style={[styles.offline, { paddingTop: insets.top + 8 }]} accessibilityLiveRegion="polite">
          <T kind="medium" color="#FFFFFF" style={styles.center}>No connection to the server. Your taps cannot be saved now.</T>
        </View>
      )}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: (isSignedIn && !isOnline ? 0 : insets.top) + 16, paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={isSignedIn ? <RefreshControl refreshing={isPulling} onRefresh={pull} colors={[colors.me]} tintColor={colors.me} /> : undefined}
      >
        <View style={styles.head}>
          {hasBack && (
            <Pressable accessibilityRole="button" onPress={goBack} style={styles.back}>
              <Icon name="back" color={colors.me} />
              <T kind="medium" color={colors.me}>Back</T>
            </Pressable>
          )}
          {hasLogo && <Image source={logo} style={styles.logo} accessible={false} />}
          <View style={styles.titleLine}>
            <T kind="h1" style={styles.title}>{title}</T>
            {hasAccountLink && <AccountLink />}
          </View>
          {lead && <T kind="muted">{lead}</T>}
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function AccountLink() {
  const { user } = useStudy();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`Account: ${user.name}`} onPress={() => router.push('/account')} style={styles.account}>
      <T kind="medium" numberOfLines={1} style={styles.accountName}>{user.name}</T>
      <View style={styles.letter}><T kind="h3" color="#FFFFFF">{[...user.name][0].toUpperCase()}</T></View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.page },
  content: { gap: 16, paddingHorizontal: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  head: { gap: 4 },
  logo: { width: 72, height: 72, borderRadius: 16, marginBottom: 8 },
  titleLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  title: { flexShrink: 1 },
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, paddingRight: 12 },
  account: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, flexShrink: 1 },
  accountName: { flexShrink: 1, maxWidth: 140 },
  letter: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.me },
  offline: { paddingHorizontal: 16, paddingBottom: 8, backgroundColor: colors.ink },
  center: { textAlign: 'center' },
});

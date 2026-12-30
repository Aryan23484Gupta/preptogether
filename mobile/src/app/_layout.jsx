import { AnekLatin_600SemiBold } from '@expo-google-fonts/anek-latin/600SemiBold';
import { AnekLatin_700Bold } from '@expo-google-fonts/anek-latin/700Bold';
import { Hind_400Regular } from '@expo-google-fonts/hind/400Regular';
import { Hind_500Medium } from '@expo-google-fonts/hind/500Medium';
import { Hind_600SemiBold } from '@expo-google-fonts/hind/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from '../components/Button.jsx';
import { Notice } from '../components/Notice.jsx';
import { T } from '../components/Text.jsx';
import { StudyProvider, useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isLoaded, fontError] = useFonts({ AnekLatin_600SemiBold, AnekLatin_700Bold, Hind_400Regular, Hind_500Medium, Hind_600SemiBold });
  const isReady = isLoaded || Boolean(fontError);

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;
  return (
    <SafeAreaProvider>
      <StudyProvider>
        <StatusBar style="dark" />
        <Screens />
        <Notice />
      </StudyProvider>
    </SafeAreaProvider>
  );
}

// Each group of screens exists only for the students who may use it. When that changes,
// for example after signing out, the app goes to `home`.
function Screens() {
  const { status, stream, hasAccount } = useStudy();
  if (status === 'loading') return <Loading />;

  const isSignedOut = status === 'signed-out';
  const home = isSignedOut ? (hasAccount ? 'signin' : 'signup') : stream ? '(tabs)' : 'exams';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}>
      <Stack.Protected guard={isSignedOut} redirectTo={home}>
        <Stack.Screen name="signin" />
        <Stack.Screen name="signup" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedOut && Boolean(stream)} redirectTo={home}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="step/[stepId]" />
        <Stack.Screen name="difficult" />
        <Stack.Screen name="invite" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedOut} redirectTo={home}>
        <Stack.Screen name="exams" />
        <Stack.Screen name="join" />
        <Stack.Screen name="account" />
      </Stack.Protected>
    </Stack>
  );
}

function Loading() {
  const { isOnline, refresh, signOut } = useStudy();
  return (
    <View style={styles.loading}>
      {isOnline ? (
        <T kind="muted">Loading your answer sheet…</T>
      ) : (
        <>
          <T style={styles.center}>We cannot reach the server right now. Your progress is safe there.</T>
          <Button style={styles.middle} onPress={refresh}>Try again</Button>
          <Button kind="link" style={styles.middle} onPress={signOut}>Sign out</Button>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 24, backgroundColor: colors.page },
  center: { textAlign: 'center' },
  middle: { alignSelf: 'center' },
});

import { router } from 'expo-router';
import { useEffect } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { API_URL } from '../api/address.js';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { ErrorText } from '../components/Field.jsx';
import { Page } from '../components/Page.jsx';
import { T } from '../components/Text.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { formatDay, toDay } from '../context/days.js';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';

export default function Invite() {
  const { invite, partner, exam, createInvite, tell } = useStudy();
  const { submit, isBusy, error } = useSubmit(createInvite);

  // The friend joined while this screen was open, or there already is a partner.
  // dismissTo goes back to the tabs that are already open below this screen.
  const hasPartner = Boolean(partner);
  useEffect(() => {
    if (hasPartner) router.dismissTo('/together');
  }, [hasPartner]);
  if (hasPartner) return null;

  const share = () => {
    // The website link works for a friend only when the server is online.
    const link = API_URL.startsWith('https://') ? ` ${API_URL}/join/${invite.code}` : '';
    const message = `Let us prepare for ${exam.name} together. My invite code is ${invite.code}.${link}`;
    Share.share({ message }).catch(() => tell('Sharing did not work. You can tell your friend the code.', 'error'));
  };

  return (
    <Page title="Invite a friend" lead="Your friend will see your name, your finished topics, your study days and how many topics you finish in a week. Nothing else." hasBack>
      {invite ? (
        <Card title="Your invite code">
          <View style={styles.code} accessible accessibilityLabel={invite.code.split('').join(' ')}>
            {[...invite.code].map((digit, index) => (
              <View key={index} style={styles.digit}><T kind="h2" color={colors.me}>{digit}</T></View>
            ))}
          </View>
          <Button onPress={share}>Share the code</Button>
          <T kind="small">
            It works for one friend, until {formatDay(toDay(new Date(invite.expiresAt)))}. This screen opens your shared progress as soon as
            your friend joins.
          </T>
          <ErrorText>{error}</ErrorText>
          <Button kind="link" onPress={() => submit()} isBusy={isBusy}>Make a new code (this one stops working)</Button>
        </Card>
      ) : (
        <Card title="Make a code and send it">
          <T>You get a 6-digit code. It works once and stays open for 7 days.</T>
          <ErrorText>{error}</ErrorText>
          <Button onPress={() => submit()} isBusy={isBusy}>Make my invite code</Button>
        </Card>
      )}
      <Button kind="link" to="/join">Did a friend send you a code? Enter it here</Button>
    </Page>
  );
}

const styles = StyleSheet.create({
  code: { flexDirection: 'row', gap: 6 },
  digit: { flex: 1, maxWidth: 56, aspectRatio: 1, borderWidth: 2.5, borderColor: colors.me, borderRadius: 100, alignItems: 'center', justifyContent: 'center' },
});

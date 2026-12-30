import { router } from 'expo-router';
import { useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Card, Row } from '../components/Card.jsx';
import { ErrorText, Field } from '../components/Field.jsx';
import { Page } from '../components/Page.jsx';
import { T } from '../components/Text.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { useStudy } from '../context/StudyContext.jsx';
import { fonts } from '../theme.js';

export default function Join() {
  const { partner, exams, getInvite, joinInvite } = useStudy();
  const [code, setCode] = useState('');
  const [invite, setInvite] = useState(null);

  const look = useSubmit(async () => {
    if (code.length !== 6) throw new Error('An invite code has 6 digits.');
    setInvite(await getInvite(code));
  });
  const join = useSubmit(async () => {
    await joinInvite(code);
    router.dismissTo('/together');
  });

  if (partner && !join.isBusy) {
    return (
      <Page title="Join a friend" hasBack>
        <Card title={`You already study with ${partner.name}`}>
          <T>You can have one study partner at a time. To join someone else, first stop studying together.</T>
          <Button onPress={() => router.dismissTo('/together')}>Open Together</Button>
        </Card>
      </Page>
    );
  }

  if (invite) {
    const exam = exams.find((e) => e.id === invite.examId);
    const stream = exam?.streams.find((s) => s.id === invite.streamId);
    return (
      <Page title={`${invite.name} invited you`} hasBack>
        <Card title="Study together?">
          <T>You will both prepare for <T kind="bold">{exam?.name}, {stream?.name}</T>.</T>
          <T>You will see each other’s name, finished topics, study days and topics per week. Nothing else is shared. You can stop at any time.</T>
          <ErrorText>{join.error}</ErrorText>
          <Row>
            <Button onPress={() => join.submit()} isBusy={join.isBusy}>Study with {invite.name}</Button>
            <Button kind="quiet" onPress={() => setInvite(null)}>Not now</Button>
          </Row>
        </Card>
      </Page>
    );
  }

  return (
    <Page title="Join a friend" lead="Enter the 6-digit code that your friend sent you." hasBack>
      <Card style={{ gap: 18 }}>
        <Field
          label="Invite code"
          value={code}
          onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
          onSubmitEditing={() => look.submit()}
          keyboardType="number-pad"
          style={{ fontFamily: fonts.heading, fontSize: 28, letterSpacing: 8 }}
        />
        <ErrorText>{look.error}</ErrorText>
        <Button onPress={() => look.submit()} isBusy={look.isBusy}>See who invited me</Button>
      </Card>
    </Page>
  );
}

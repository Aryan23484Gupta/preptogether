import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../components/Button.jsx';
import { Card, Row } from '../../components/Card.jsx';
import { Page } from '../../components/Page.jsx';
import { Why } from '../../components/StepCard.jsx';
import { T } from '../../components/Text.jsx';
import { TopicList } from '../../components/TopicList.jsx';
import { countDone, marksText } from '../../context/progress.js';
import { useStudy } from '../../context/StudyContext.jsx';
import { colors } from '../../theme.js';

export default function StepScreen() {
  const { stepId } = useLocalSearchParams();
  const { stream, me, partner } = useStudy();
  const index = stream.steps.findIndex((step) => step.id === stepId);
  if (index === -1) return <Redirect href="/path" />;

  const step = stream.steps[index];
  const [before, after] = [stream.steps[index - 1], stream.steps[index + 1]];
  const total = step.topics.length;
  const open = (other) => router.replace(`/step/${other.id}`);

  return (
    <Page key={step.id} title={step.name} lead={`Step ${index + 1} of ${stream.steps.length}. ${marksText(stream, step)}.`} hasBack>
      <Why step={step} />
      <Card style={{ gap: 0, paddingTop: 12, paddingBottom: 4 }}>
        <View style={styles.head}>
          <T kind="bold" color={colors.me}>You {countDone(step.topics, me.done)}/{total}</T>
          {partner && <T kind="bold" color={colors.partner} style={styles.partner}>{partner.name} {countDone(step.topics, partner.done)}/{total}</T>}
        </View>
        <TopicList step={step} />
      </Card>
      <T kind="small">Tap a topic when you finish it. Tap again to undo. The arrow shows what to study, and there you can mark a topic as difficult.</T>
      <Row>
        {before && <Button kind="quiet" onPress={() => open(before)}>Back: {before.name}</Button>}
        {after && <Button kind="quiet" onPress={() => open(after)}>Next: {after.name}</Button>}
      </Row>
    </Page>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: colors.ink },
  partner: { flexShrink: 1 },
});

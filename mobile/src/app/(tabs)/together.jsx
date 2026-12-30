import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Bubble, BubbleRow } from '../../components/Bubble.jsx';
import { Button } from '../../components/Button.jsx';
import { Card, Row } from '../../components/Card.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { Page } from '../../components/Page.jsx';
import { Score } from '../../components/Score.jsx';
import { T } from '../../components/Text.jsx';
import { WeeklyGoal } from '../../components/WeeklyGoal.jsx';
import { useSubmit } from '../../components/useSubmit.js';
import { weekOf } from '../../context/days.js';
import { allTopics, countDone, plural } from '../../context/progress.js';
import { useStudy } from '../../context/StudyContext.jsx';
import { colors, whoColor } from '../../theme.js';

export default function Together() {
  const { partner } = useStudy();
  return partner ? <WithPartner /> : <WithoutPartner />;
}

function WithoutPartner() {
  return (
    <Page title="Together">
      <Card title="You have no study partner yet">
        <T>Invite one friend who prepares for the same exam. Then you will see both answer sheets here, side by side.</T>
        <Row>
          <Button to="/invite">Invite a friend</Button>
          <Button kind="quiet" to="/join">I have a code</Button>
        </Row>
      </Card>
    </Page>
  );
}

function whoIsAhead(mine, theirs, name) {
  if (mine === theirs) return `You and ${name} are level.`;
  const gap = plural(Math.abs(mine - theirs), 'topic');
  return mine > theirs ? `You are ahead by ${gap}.` : `${name} is ahead by ${gap}.`;
}

function WithPartner() {
  const { stream, me, partner } = useStudy();
  const topics = allTopics(stream);
  const mine = countDone(topics, me.done);
  const theirs = countDone(topics, partner.done);
  const toCatchUp = topics.filter((topic) => partner.done.has(topic.id) && !me.done.has(topic.id));

  return (
    <Page title="Together" lead={whoIsAhead(mine, theirs, partner.name)}>
      <Card>
        <View style={styles.scores}>
          <Score who="me" name="You" count={mine} total={topics.length} />
          <Score who="partner" name={partner.name} count={theirs} total={topics.length} />
        </View>
      </Card>
      <Card title="This week">
        <Week />
        <T kind="muted">Study days in a row: you {me.streak}, {partner.name} {partner.streak}.</T>
      </Card>
      <WeeklyGoal />
      <Card title={`${partner.name} finished, you have not`}>
        {toCatchUp.length === 0 && <T kind="muted">Nothing here. You finished every topic that {partner.name} finished.</T>}
        <View>
          {toCatchUp.map((topic, index) => (
            <Pressable key={topic.id} accessibilityRole="link" onPress={() => router.push(`/step/${topic.step.id}`)} style={[styles.catchUp, index > 0 && styles.line]}>
              <Bubble who="partner" size={22} isFilled />
              <View style={styles.fill}>
                <T kind="medium">{topic.name}</T>
                <T kind="small">{topic.step.name}</T>
              </View>
            </Pressable>
          ))}
        </View>
      </Card>
      <Card title="Step by step">
        {stream.steps.map((step, index) => (
          <Pressable key={step.id} accessibilityRole="link" onPress={() => router.push(`/step/${step.id}`)} style={[styles.step, styles.line]}>
            <T kind="bold">{index + 1}. {step.name}</T>
            <StepLine step={step} who="me" name="You" done={me.done} />
            <StepLine step={step} who="partner" name={partner.name} done={partner.done} />
          </Pressable>
        ))}
      </Card>
      <StopTogether name={partner.name} />
    </Page>
  );
}

function StepLine({ step, who, name, done }) {
  const count = `${countDone(step.topics, done)}/${step.topics.length}`;
  return (
    <View style={styles.stepLine} accessibilityLabel={`${name}: ${count}`}>
      <BubbleRow topics={step.topics} done={done} who={who} size={14} />
      <T kind="smallBold" color={whoColor[who]}>{count}</T>
    </View>
  );
}

function Week() {
  const { day, me, partner } = useStudy();
  const week = weekOf(day);
  const people = [
    { who: 'me', name: 'You', studyDays: me.studyDays },
    { who: 'partner', name: partner.name, studyDays: partner.studyDays },
  ];
  return (
    <View style={styles.week}>
      <View style={styles.weekRow}>
        <View style={styles.weekName} />
        {week.map((d) => (
          <View key={d.day} style={styles.weekDay}>
            <View style={[styles.letter, d.day === day && styles.today]}>
              <T kind="medium" color={d.day === day ? '#FFFFFF' : colors.softInk} accessibilityLabel={d.name}>{d.name.slice(0, 1)}</T>
            </View>
          </View>
        ))}
      </View>
      {people.map(({ who, name, studyDays }) => (
        <View key={who} style={styles.weekRow}>
          <T kind="bold" color={whoColor[who]} style={styles.weekName}>{name}</T>
          {week.map((d) => (
            <View
              key={d.day}
              accessible
              accessibilityLabel={`${name}, ${d.name}: ${studyDays.has(d.day) ? 'studied' : 'no study'}`}
              style={[styles.weekDay, d.day > day && !studyDays.has(d.day) && { opacity: 0.35 }]}
            >
              <Bubble who={who} size={22} isFilled={studyDays.has(d.day)} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function StopTogether({ name }) {
  const { stopPartner } = useStudy();
  const [isAsking, setIsAsking] = useState(false);
  const { submit, isBusy, error } = useSubmit(stopPartner);

  return (
    <>
      <Button kind="quiet" onPress={() => setIsAsking(true)}>Stop studying together</Button>
      {isAsking && (
        <ConfirmDialog
          title={`Stop studying with ${name}?`}
          confirmLabel="Yes, stop"
          cancelLabel="Keep studying together"
          isBusy={isBusy}
          error={error}
          onConfirm={() => submit()}
          onCancel={() => setIsAsking(false)}
        >
          <T>You will no longer see each other’s progress. You both keep your own. To start again, one of you must send a new invite.</T>
        </ConfirmDialog>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  scores: { flexDirection: 'row', gap: 16 },
  fill: { flex: 1 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  catchUp: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingVertical: 6 },
  step: { gap: 6, paddingTop: 12 },
  stepLine: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  week: { gap: 10 },
  weekRow: { flexDirection: 'row', alignItems: 'center' },
  weekName: { width: '27%', paddingRight: 8, lineHeight: 21 },
  weekDay: { flex: 1, alignItems: 'center' },
  letter: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  today: { backgroundColor: colors.ink },
});

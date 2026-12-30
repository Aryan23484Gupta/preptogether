import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AnswerSheet } from '../../components/AnswerSheet.jsx';
import { Button } from '../../components/Button.jsx';
import { Card, Row } from '../../components/Card.jsx';
import { Chips } from '../../components/Chips.jsx';
import { DayOverview } from '../../components/DayOverview.jsx';
import { MarkRow } from '../../components/MarkRow.jsx';
import { Page } from '../../components/Page.jsx';
import { Priority } from '../../components/Priority.jsx';
import { Revision } from '../../components/Revision.jsx';
import { Score } from '../../components/Score.jsx';
import { StudyPlan } from '../../components/StudyPlan.jsx';
import { T } from '../../components/Text.jsx';
import { UpdateBar } from '../../components/UpdateBar.jsx';
import { formatDay, greeting } from '../../context/days.js';
import { allTopics, countDone, marksText, nextTopic } from '../../context/progress.js';
import { useStudy } from '../../context/StudyContext.jsx';
import { colors } from '../../theme.js';

export default function Today() {
  const { day, user, stream, me, partner, weeklyGoal, toggleDaily } = useStudy();
  const topics = allTopics(stream);

  return (
    <Page title="Today" lead={`${greeting()}, ${user.name}. ${formatDay(day)}.`} hasAccountLink>
      <UpdateBar />
      <DayOverview />
      <NextTopic />
      <Revision />
      <Card title="Daily practice" aside={`${me.daily.size} of ${stream.dailyPractice.length}`}>
        <T kind="muted">This list starts empty every day.</T>
        <View>
          {stream.dailyPractice.map((item, index) => (
            <MarkRow key={item.id} name={item.name} isFirst={index === 0} isDone={me.daily.has(item.id)} onToggle={() => toggleDaily(item)} />
          ))}
        </View>
      </Card>
      <StudyPlan />
      <Card title="Progress" style={{ gap: 20, overflow: 'hidden' }}>
        <View style={styles.scores}>
          <Score who="me" name="You" count={countDone(topics, me.done)} total={topics.length} />
          {partner ? (
            <Score who="partner" name={partner.name} count={countDone(topics, partner.done)} total={topics.length} />
          ) : (
            <View style={styles.noPartner}>
              <T kind="bold" color={colors.softInk}>Your partner</T>
              <Button kind="partner" to="/invite" style={styles.middle}>Invite a friend</Button>
              <Button kind="link" to="/join" style={styles.middle}>I have a code</Button>
            </View>
          )}
        </View>
        {weeklyGoal && (
          <T kind="medium" color={colors.me} style={styles.goal} accessibilityRole="link" onPress={() => router.navigate('/together')}>
            Weekly goal: you {me.thisWeek} of {weeklyGoal}, {partner.name} {partner.thisWeek} of {weeklyGoal}
          </T>
        )}
        <AnswerSheet steps={stream.steps} mine={me.done} partner={partner} />
      </Card>
    </Page>
  );
}

// The next topic of the whole study order, or of one paper that the student picks.
function NextTopic() {
  const { stream, me, toggleTopic } = useStudy();
  const [paperId, setPaperId] = useState('order');
  const next = nextTopic(stream, me.done, paperId === 'order' ? null : paperId);

  return (
    <View style={styles.next}>
      <Chips
        isLight
        value={paperId}
        onChange={setPaperId}
        options={[{ id: 'order', label: 'Study order' }, ...stream.papers.map((paper) => ({ id: paper.id, label: paper.shortTitle }))]}
      />
      {next ? (
        <>
          <T color="#FFFFFF">Study next, from step {next.stepNumber}: {next.step.name}</T>
          <T kind="h1" color="#FFFFFF">{next.name}</T>
          <Row style={{ rowGap: 2 }}>
            {next.priority && <Priority level={next.priority} color="#FFFFFF" />}
            <T kind="small" color="#FFFFFF">{marksText(stream, next.step)}</T>
          </Row>
          {next.covers?.map((item) => <T key={item} color="#FFFFFF">• {item}</T>)}
          <Row style={{ marginTop: 8 }}>
            <Button kind="light" onPress={() => toggleTopic(next, { canUndo: true })}>Mark as done</Button>
            <Button kind="outlineLight" to={`/step/${next.step.id}`}>Open step {next.stepNumber}</Button>
          </Row>
        </>
      ) : (
        <>
          <T color="#FFFFFF">Every topic here is done</T>
          <T kind="h1" color="#FFFFFF">This sheet is full</T>
          <Button kind="light" onPress={() => router.navigate('/path')}>Revise your topics</Button>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  next: { gap: 8, padding: 16, paddingBottom: 20, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.me },
  scores: { flexDirection: 'row', gap: 16 },
  noPartner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  middle: { alignSelf: 'center' },
  goal: { textAlign: 'center', paddingVertical: 10, textDecorationLine: 'underline' },
});

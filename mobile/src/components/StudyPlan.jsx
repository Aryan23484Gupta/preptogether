import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, formatDate } from '../context/days.js';
import { allTopics, countDone, plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { colors } from '../theme.js';
import { Button } from './Button.jsx';
import { Card, Row } from './Card.jsx';
import { DateField } from './DateField.jsx';
import { ErrorText } from './Field.jsx';
import { T } from './Text.jsx';
import { useSubmit } from './useSubmit.js';

export function StudyPlan() {
  const { plan } = useStudy();
  const [isEditing, setIsEditing] = useState(false);
  const isOver = plan?.daysLeft === 0;

  return (
    <Card title="Study plan">
      {plan && !isEditing ? (
        <>
          <PlanStatus plan={plan} />
          <Button kind="quiet" onPress={() => setIsEditing(true)}>{isOver ? 'Choose a new date' : 'Change the date'}</Button>
        </>
      ) : (
        <PlanForm key={plan?.targetDay} plan={plan} onClose={() => setIsEditing(false)} />
      )}
    </Card>
  );
}

function PlanStatus({ plan }) {
  const { stream, me } = useStudy();
  const topics = allTopics(stream);
  const left = topics.length - countDone(topics, me.done);
  if (left === 0) return <T>You finished all {topics.length} topics. Now revise them until the exam.</T>;
  if (plan.daysLeft === 0) {
    return <T>Your target date was {formatDate(plan.targetDay)}. You still have {plural(left, 'topic')} left.</T>;
  }
  return (
    <>
      <T kind="h2">
        <T kind="h1" color={colors.me}>{me.doneToday} of {plan.todayGoal}</T> {plan.todayGoal === 1 ? 'topic' : 'topics'} today
      </T>
      <View style={plan.behind > 0 && styles.behind}>
        <T kind="bold" color={plan.behind > 0 ? '#FFFFFF' : colors.ink}>{statusText(plan)}</T>
      </View>
      <T kind="muted">
        {plural(left, 'topic')} left and {plural(plan.daysLeft, 'day')} left, until {formatDate(plan.targetDay)}.
      </T>
    </>
  );
}

function statusText({ behind, ahead }) {
  if (behind) return `You are ${plural(behind, 'topic')} behind. Today's number helps you catch up.`;
  return ahead ? `You are ${plural(ahead, 'topic')} ahead of your plan.` : 'You are on time.';
}

function PlanForm({ plan, onClose }) {
  const { day, savePlan, removePlan } = useStudy();
  const [target, setTarget] = useState(plan?.daysLeft ? plan.targetDay : null);
  const save = useSubmit(async () => {
    if (!target) throw new Error('Choose a target date first.');
    await savePlan(target);
    onClose();
  });
  const remove = useSubmit(async () => {
    await removePlan();
    onClose();
  });

  return (
    <>
      <T kind="muted">
        {plan
          ? 'A new date starts a new plan from today.'
          : 'Choose the day when you want to finish the syllabus. You will see how many topics to finish each day.'}
      </T>
      <DateField label="Target date" value={target} min={day} max={addDays(day, 1095)} onChange={setTarget} />
      <ErrorText>{save.error ?? remove.error}</ErrorText>
      <Row>
        <Button onPress={() => save.submit()} isBusy={save.isBusy}>{plan ? 'Save date' : 'Make my plan'}</Button>
        {plan && <Button kind="quiet" onPress={onClose}>Cancel</Button>}
        {plan && <Button kind="link" onPress={() => remove.submit()} isBusy={remove.isBusy}>Remove the plan</Button>}
      </Row>
    </>
  );
}

const styles = StyleSheet.create({
  behind: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: colors.ink },
});

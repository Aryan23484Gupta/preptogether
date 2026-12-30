import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { whoColor } from '../theme.js';
import { Bubble } from './Bubble.jsx';
import { Button } from './Button.jsx';
import { Card, Row } from './Card.jsx';
import { ErrorText, Field } from './Field.jsx';
import { T } from './Text.jsx';
import { useSubmit } from './useSubmit.js';

// One goal for both partners. Each of them finishes this many topics from Monday to Sunday.
export function WeeklyGoal() {
  const { weeklyGoal, me, partner } = useStudy();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <Card title="Weekly goal" aside={weeklyGoal && `${plural(weeklyGoal, 'topic')} each`}>
      {weeklyGoal && !isEditing ? (
        <>
          <GoalLine who="me" name="You" count={me.thisWeek} goal={weeklyGoal} />
          <GoalLine who="partner" name={partner.name} count={partner.thisWeek} goal={weeklyGoal} />
          {me.lastWeek + partner.lastWeek > 0 && (
            <T kind="muted">Last week: you {me.lastWeek}, {partner.name} {partner.lastWeek}.</T>
          )}
          <Button kind="quiet" onPress={() => setIsEditing(true)}>Change the goal</Button>
        </>
      ) : (
        <GoalForm onClose={() => setIsEditing(false)} />
      )}
    </Card>
  );
}

function GoalLine({ who, name, count, goal }) {
  return (
    <View style={styles.goal}>
      <View style={styles.line}>
        <T kind="bold" color={whoColor[who]} style={styles.name}>{name}</T>
        <T kind="bold" color={whoColor[who]}>{count >= goal ? 'Goal reached, ' : ''}{count} of {goal}</T>
      </View>
      <View style={styles.bubbles}>
        {Array.from({ length: goal }, (_, index) => <Bubble key={index} who={who} size={18} isFilled={index < count} />)}
      </View>
    </View>
  );
}

function GoalForm({ onClose }) {
  const { weeklyGoal, partner, saveGoal, removeGoal } = useStudy();
  const [topics, setTopics] = useState(String(weeklyGoal ?? 10));
  const save = useSubmit(async () => {
    await saveGoal(Number(topics));
    onClose();
  });
  const remove = useSubmit(async () => {
    await removeGoal();
    onClose();
  });

  return (
    <>
      <T kind="muted">You and {partner.name} share this goal. Both of you can change it, and both see the result.</T>
      <Field label="Topics for each of you, every week" value={topics} onChangeText={(text) => setTopics(text.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={2} />
      <ErrorText>{save.error ?? remove.error}</ErrorText>
      <Row>
        <Button onPress={() => save.submit()} isBusy={save.isBusy}>{weeklyGoal ? 'Save goal' : 'Set the goal'}</Button>
        {weeklyGoal && <Button kind="quiet" onPress={onClose}>Cancel</Button>}
        {weeklyGoal && <Button kind="link" onPress={() => remove.submit()} isBusy={remove.isBusy}>Remove the goal</Button>}
      </Row>
    </>
  );
}

const styles = StyleSheet.create({
  goal: { gap: 6 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  name: { flexShrink: 1 },
  bubbles: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
});

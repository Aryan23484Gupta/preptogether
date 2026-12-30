import { useState } from 'react';
import { plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { Bubble } from './Bubble.jsx';
import { Button } from './Button.jsx';
import { Card } from './Card.jsx';
import { ErrorText } from './ConfirmDialog.jsx';
import { Field } from './Field.jsx';
import { useSubmit } from './useSubmit.js';

// One goal for both partners. Each of them finishes this many topics from Monday to Sunday.
export function WeeklyGoal() {
  const { weeklyGoal, me, partner } = useStudy();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <Card title="Weekly goal" className="card--goal" aside={weeklyGoal && <span className="muted">{plural(weeklyGoal, 'topic')} each</span>}>
      {weeklyGoal && !isEditing ? (
        <>
          <GoalLine who="me" name="You" count={me.thisWeek} goal={weeklyGoal} />
          <GoalLine who="partner" name={partner.name} count={partner.thisWeek} goal={weeklyGoal} />
          {me.lastWeek + partner.lastWeek > 0 && (
            <p className="muted">Last week: you {me.lastWeek}, {partner.name} {partner.lastWeek}.</p>
          )}
          <Button kind="quiet" onClick={() => setIsEditing(true)}>Change the goal</Button>
        </>
      ) : (
        <GoalForm onClose={() => setIsEditing(false)} />
      )}
    </Card>
  );
}

function GoalLine({ who, name, count, goal }) {
  return (
    <div className="goal">
      <p className={`goal__head ${who}-text`}>
        <span>{name}</span>
        <span>{count >= goal ? 'Goal reached, ' : ''}{count} of {goal}</span>
      </p>
      <span className="bubble-row" aria-hidden="true">
        {Array.from({ length: goal }, (_, index) => <Bubble key={index} who={who} isFilled={index < count} />)}
      </span>
    </div>
  );
}

function GoalForm({ onClose }) {
  const { weeklyGoal, partner, saveGoal, removeGoal } = useStudy();
  const save = useSubmit(async (topics) => {
    await saveGoal(topics);
    onClose();
  });
  const remove = useSubmit(async () => {
    await removeGoal();
    onClose();
  });

  return (
    <form
      className="plan__form"
      onSubmit={(event) => {
        event.preventDefault();
        save.submit(Number(new FormData(event.currentTarget).get('topics')));
      }}
    >
      <p className="muted">You and {partner.name} share this goal. Both of you can change it, and both see the result.</p>
      <Field label="Topics for each of you, every week">
        {(props) => <input {...props} name="topics" type="number" inputMode="numeric" min={1} max={50} step={1} defaultValue={weeklyGoal ?? 10} required />}
      </Field>
      <ErrorText>{save.error ?? remove.error}</ErrorText>
      <div className="actions">
        <Button type="submit" isBusy={save.isBusy}>{weeklyGoal ? 'Save goal' : 'Set the goal'}</Button>
        {weeklyGoal && <Button kind="quiet" onClick={onClose}>Cancel</Button>}
        {weeklyGoal && <Button kind="link" onClick={remove.submit} isBusy={remove.isBusy}>Remove the goal</Button>}
      </div>
    </form>
  );
}

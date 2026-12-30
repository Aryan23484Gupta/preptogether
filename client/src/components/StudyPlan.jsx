import { useState } from 'react';
import { addDays, formatDate } from '../context/days.js';
import { allTopics, countDone, plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { Button } from './Button.jsx';
import { Card } from './Card.jsx';
import { ErrorText } from './ConfirmDialog.jsx';
import { Field } from './Field.jsx';
import { useSubmit } from './useSubmit.js';

export function StudyPlan() {
  const { plan } = useStudy();
  const [isEditing, setIsEditing] = useState(false);
  const isOver = plan?.daysLeft === 0;

  return (
    <Card title="Study plan" className="card--plan">
      {plan && !isEditing ? (
        <>
          <PlanStatus plan={plan} />
          <Button kind="quiet" onClick={() => setIsEditing(true)}>{isOver ? 'Choose a new date' : 'Change the date'}</Button>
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
  if (left === 0) return <p>You finished all {topics.length} topics. Now revise them until the exam.</p>;
  if (plan.daysLeft === 0) {
    return <p>Your target date was {formatDate(plan.targetDay)}. You still have {plural(left, 'topic')} left.</p>;
  }
  return (
    <>
      <p className="plan__today">
        <strong>{me.doneToday} of {plan.todayGoal}</strong> {plan.todayGoal === 1 ? 'topic' : 'topics'} today
      </p>
      <p className={`plan__status ${plan.behind ? 'is-behind' : ''}`}>{statusText(plan)}</p>
      <p className="muted">
        {plural(left, 'topic')} left and {plural(plan.daysLeft, 'day')} left, until {formatDate(plan.targetDay)}.
      </p>
    </>
  );
}

function statusText({ behind, ahead }) {
  if (behind) return `You are ${plural(behind, 'topic')} behind. Today's number helps you catch up.`;
  return ahead ? `You are ${plural(ahead, 'topic')} ahead of your plan.` : 'You are on time.';
}

function PlanForm({ plan, onClose }) {
  const { day, savePlan, removePlan } = useStudy();
  const save = useSubmit(async (targetDay) => {
    await savePlan(targetDay);
    onClose();
  });
  const remove = useSubmit(async () => {
    await removePlan();
    onClose();
  });

  return (
    <form
      className="plan__form"
      onSubmit={(event) => {
        event.preventDefault();
        save.submit(new FormData(event.currentTarget).get('targetDay'));
      }}
    >
      <p className="muted">
        {plan
          ? 'A new date starts a new plan from today.'
          : 'Choose the day when you want to finish the syllabus. You will see how many topics to finish each day.'}
      </p>
      <Field label="Target date">
        {(props) => (
          <input {...props} name="targetDay" type="date" min={day} max={addDays(day, 1095)} defaultValue={plan?.daysLeft ? plan.targetDay : ''} required />
        )}
      </Field>
      <ErrorText>{save.error ?? remove.error}</ErrorText>
      <div className="actions">
        <Button type="submit" isBusy={save.isBusy}>{plan ? 'Save date' : 'Make my plan'}</Button>
        {plan && <Button kind="quiet" onClick={onClose}>Cancel</Button>}
        {plan && <Button kind="link" onClick={remove.submit} isBusy={remove.isBusy}>Remove the plan</Button>}
      </div>
    </form>
  );
}

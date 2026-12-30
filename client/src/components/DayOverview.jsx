import { plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

// Three numbers that answer "how is my day going?" at one look.
export function DayOverview() {
  const { day, me, plan } = useStudy();
  const goal = plan?.daysLeft ? plan.todayGoal : null;
  const toRevise = me.toRevise.length;
  const revised = me.toRevise.filter((item) => me.revised.has(item.topicId)).length;

  return (
    <ul className="overview">
      <li>
        <strong>{me.doneToday}{goal ? <small> of {goal}</small> : null}</strong>
        <span>{goal ? 'topics today' : me.doneToday === 1 ? 'topic done today' : 'topics done today'}</span>
      </li>
      <li>
        <strong>{revised}{toRevise ? <small> of {toRevise}</small> : null}</strong>
        <span>{toRevise ? 'revised today' : 'to revise today'}</span>
      </li>
      <li>
        <strong>{me.streak}</strong>
        <span>{me.streak > 0 && !me.studyDays.has(day) ? 'day streak, study today to keep it' : 'day streak'}</span>
        <span className="sr-only">{plural(me.streak, 'study day')} in a row</span>
      </li>
    </ul>
  );
}

import { useState } from 'react';
import { Link } from 'react-router';
import { AnswerSheet } from '../components/AnswerSheet.jsx';
import { Button, ButtonLink } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { MarkRow } from '../components/MarkRow.jsx';
import { Page } from '../components/Page.jsx';
import { Priority } from '../components/Priority.jsx';
import { Revision } from '../components/Revision.jsx';
import { Score } from '../components/Score.jsx';
import { StudyPlan } from '../components/StudyPlan.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { formatDay } from '../context/days.js';
import { allTopics, countDone, marksText, nextTopic } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

export function Today() {
  const { day, stream, me, partner, weeklyGoal, toggleDaily } = useStudy();
  const topics = allTopics(stream);

  return (
    <Page title="Today" lead={`${formatDay(day)}.${streakText(me, day)}`} className="page--today">
      <NextTopic />
      <Revision />
      <StudyPlan />

      <Card title="Progress" className="card--sheet">
        <div className="scores">
          <Score who="me" name="You" count={countDone(topics, me.done)} total={topics.length} />
          {partner ? (
            <Score who="partner" name={partner.name} count={countDone(topics, partner.done)} total={topics.length} />
          ) : (
            <div className="score score--empty">
              <span className="score__name">Your partner</span>
              <ButtonLink kind="partner" to="/invite">Invite a friend</ButtonLink>
              <ButtonLink kind="link" to="/join">I have a code</ButtonLink>
            </div>
          )}
        </div>
        {weeklyGoal && (
          <Link className="goal-link" to="/together">
            Weekly goal: you {me.thisWeek} of {weeklyGoal}, {partner.name} {partner.thisWeek} of {weeklyGoal}
          </Link>
        )}
        <AnswerSheet steps={stream.steps} mine={me.done} partner={partner} />
      </Card>

      <Card title="Daily practice" aside={<span className="muted">{me.daily.size} of {stream.dailyPractice.length}</span>} className="card--daily">
        <p className="muted">This list starts empty every day.</p>
        <ul className="marks">
          {stream.dailyPractice.map((item) => (
            <MarkRow key={item.id} name={item.name} isDone={me.daily.has(item.id)} onToggle={() => toggleDaily(item)} />
          ))}
        </ul>
      </Card>
    </Page>
  );
}

function streakText(me, day) {
  if (me.streak < 2) return '';
  return me.studyDays.has(day)
    ? ` You studied ${me.streak} days in a row.`
    : ` Study today to keep your streak of ${me.streak} days.`;
}

// The next topic of the whole study order, or of one paper that the student picks.
function NextTopic() {
  const { stream, me, toggleTopic } = useStudy();
  const [paperId, setPaperId] = useState('order');
  const next = nextTopic(stream, me.done, paperId === 'order' ? null : paperId);

  return (
    <section className="next" aria-labelledby="next-title">
      <Tabs
        kind="chips chips--light"
        label="Next topic from"
        value={paperId}
        onChange={setPaperId}
        options={[{ id: 'order', label: 'Study order' }, ...stream.papers.map((paper) => ({ id: paper.id, label: paper.shortTitle }))]}
      />
      {next ? (
        <div className="next__topic" key={next.id}>
          <p className="next__step">Study next, from step {next.stepNumber}: {next.step.name}</p>
          <h2 id="next-title">{next.name}</h2>
          <p className="next__meta">
            {next.priority && <Priority level={next.priority} />}
            <span>{marksText(stream, next.step)}</span>
          </p>
          {next.covers && <ul className="next__covers">{next.covers.map((item) => <li key={item}>{item}</li>)}</ul>}
          <div className="actions">
            <Button kind="light" onClick={() => toggleTopic(next)}>Mark as done</Button>
            <ButtonLink kind="outline-light" to={`/path/${next.step.id}`}>Open step {next.stepNumber}</ButtonLink>
          </div>
        </div>
      ) : (
        <div className="next__topic">
          <p className="next__step">Every topic here is done</p>
          <h2 id="next-title">This sheet is full</h2>
          <div className="actions"><ButtonLink kind="light" to="/path">Revise your topics</ButtonLink></div>
        </div>
      )}
    </section>
  );
}

import { useState } from 'react';
import { Link } from 'react-router';
import { Bubble, BubbleRow } from '../components/Bubble.jsx';
import { Button, ButtonLink } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { Page } from '../components/Page.jsx';
import { Score } from '../components/Score.jsx';
import { WeeklyGoal } from '../components/WeeklyGoal.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { weekOf } from '../context/days.js';
import { allTopics, countDone, plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

export function Together() {
  const { partner } = useStudy();
  return partner ? <WithPartner /> : <WithoutPartner />;
}

function WithoutPartner() {
  return (
    <Page title="Together" className="page--narrow">
      <Card title="You have no study partner yet">
        <p>Invite one friend who prepares for the same exam. Then you will see both answer sheets here, side by side.</p>
        <div className="actions">
          <ButtonLink to="/invite">Invite a friend</ButtonLink>
          <ButtonLink kind="quiet" to="/join">I have a code</ButtonLink>
        </div>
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
  const { day, stream, me, partner } = useStudy();
  const topics = allTopics(stream);
  const mine = countDone(topics, me.done);
  const theirs = countDone(topics, partner.done);
  const toCatchUp = topics.filter((topic) => partner.done.has(topic.id) && !me.done.has(topic.id));

  return (
    <Page title="Together" lead={whoIsAhead(mine, theirs, partner.name)} className="page--together">
      <Card className="card--scores">
        <div className="scores">
          <Score who="me" name="You" count={mine} total={topics.length} />
          <Score who="partner" name={partner.name} count={theirs} total={topics.length} />
        </div>
      </Card>

      <Card title="This week" className="card--week">
        <Week day={day} me={me} partner={partner} />
        <p className="muted">Study days in a row: you {me.streak}, {partner.name} {partner.streak}.</p>
      </Card>

      <WeeklyGoal />

      <Card title={`${partner.name} finished, you have not`} className="card--catch-up">
        {toCatchUp.length > 0 ? (
          <ul className="catch-up">
            {toCatchUp.map((topic) => (
              <li key={topic.id}>
                <Link to={`/path/${topic.step.id}`}>
                  <Bubble who="partner" size="medium" isFilled />
                  <span>{topic.name}<small>{topic.step.name}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Nothing here. You finished every topic that {partner.name} finished.</p>
        )}
      </Card>

      <Card title="Step by step" className="card--compare">
        <ol className="compare">
          {stream.steps.map((step, index) => {
            const [a, b] = [countDone(step.topics, me.done), countDone(step.topics, partner.done)];
            return (
              <li key={step.id}>
                <Link to={`/path/${step.id}`}><span aria-hidden="true">{index + 1}. </span>{step.name}</Link>
                <div className="compare__line me-text">
                  <BubbleRow topics={step.topics} done={me.done} who="me" />
                  <span><span className="sr-only">You: </span>{a}/{step.topics.length}</span>
                </div>
                <div className="compare__line partner-text">
                  <BubbleRow topics={step.topics} done={partner.done} who="partner" />
                  <span><span className="sr-only">{partner.name}: </span>{b}/{step.topics.length}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </Card>

      <StopTogether name={partner.name} />
    </Page>
  );
}

function Week({ day, me, partner }) {
  const week = weekOf(day);
  const people = [
    { who: 'me', name: 'You', studyDays: me.studyDays },
    { who: 'partner', name: partner.name, studyDays: partner.studyDays },
  ];
  return (
    <table className="week">
      <thead>
        <tr>
          <td />
          {week.map((d) => (
            <th key={d.day} scope="col" className={d.day === day ? 'is-today' : ''}>
              <abbr title={d.name}>{d.name.slice(0, 1)}</abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {people.map(({ who, name, studyDays }) => (
          <tr key={who}>
            <th scope="row" className={`${who}-text`}>{name}</th>
            {week.map((d) => (
              <td key={d.day} className={d.day > day && !studyDays.has(d.day) ? 'is-future' : ''}>
                <Bubble who={who} size="medium" isFilled={studyDays.has(d.day)} />
                <span className="sr-only">{studyDays.has(d.day) ? 'studied' : 'no study'}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function StopTogether({ name }) {
  const { stopPartner } = useStudy();
  const [isAsking, setIsAsking] = useState(false);
  const { submit, isBusy, error } = useSubmit(stopPartner);

  return (
    <div className="stop">
      <Button kind="quiet" onClick={() => setIsAsking(true)}>Stop studying together</Button>
      {isAsking && (
        <ConfirmDialog
          title={`Stop studying with ${name}?`}
          confirmLabel="Yes, stop"
          cancelLabel="Keep studying together"
          isBusy={isBusy}
          error={error}
          onConfirm={submit}
          onCancel={() => setIsAsking(false)}
        >
          <p>You will no longer see each other’s progress. You both keep your own. To start again, one of you must send a new invite.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

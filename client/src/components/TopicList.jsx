import { useState } from 'react';
import { pastWeight, plural } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { Bubble } from './Bubble.jsx';
import { Button } from './Button.jsx';
import { Chevron } from './Chevron.jsx';
import { Priority } from './Priority.jsx';

// The topics of one step. `shown` can hide some of them, for a search or a filter.
export function TopicList({ step, shown = step.topics }) {
  return (
    <ol className="topics">
      {shown.map((topic) => (
        <TopicRow key={topic.id} step={step} topic={topic} number={step.topics.indexOf(topic) + 1} />
      ))}
    </ol>
  );
}

function TopicRow({ step, topic, number }) {
  const { me, partner, toggleTopic, toggleDifficult } = useStudy();
  const [isOpen, setIsOpen] = useState(false);
  const isDone = me.done.has(topic.id);
  const isDifficult = me.difficult.has(topic.id);
  const partnerDone = partner?.done.has(topic.id);
  const weight = pastWeight(step, topic);
  const detailsId = `about-${topic.id}`;

  return (
    <li className={`topic ${isOpen ? 'is-open' : ''}`}>
      <div className="topic__line">
        <button type="button" className="topic__mark" aria-pressed={isDone} onClick={() => toggleTopic(topic)}>
          <Bubble size="large" isFilled={isDone}>{number}</Bubble>
          <span className="topic__text">
            <span className="topic__name">{topic.name}</span>
            <span className="topic__meta">
              {isDifficult && <span className="tag">Difficult</span>}
              {topic.priority && <Priority level={topic.priority} />}
              {weight && <span>{weight.marks > 0 ? `about ${plural(roundMarks(weight.marks), 'mark')}` : 'not in recent papers'}</span>}
            </span>
          </span>
          {partner && (
            <span className="topic__partner">
              <Bubble who="partner" size="medium" isFilled={partnerDone} />
              <span className="sr-only">{partnerDone ? `${partner.name} finished this` : `${partner.name} has not finished this`}</span>
            </span>
          )}
        </button>
        <button
          type="button"
          className="topic__more"
          aria-expanded={isOpen}
          aria-controls={detailsId}
          aria-label={`What to study in ${topic.name}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <Chevron isOpen={isOpen} />
        </button>
      </div>
      {isOpen && (
        <div className="topic__details" id={detailsId}>
          {topic.covers && <ul>{topic.covers.map((item) => <li key={item}>{item}</li>)}</ul>}
          {weight && (
            <p>
              Questions in past papers: {weight.years.map((year) => `${topic.pastQuestions[year]} in ${year}`).join(', ')}.
            </p>
          )}
          <Button kind="quiet" onClick={() => toggleDifficult(topic)}>
            {isDifficult ? 'Not difficult any more' : 'Mark as difficult'}
          </Button>
        </div>
      )}
    </li>
  );
}

const roundMarks = (marks) => (marks < 1 ? 1 : Math.round(marks));

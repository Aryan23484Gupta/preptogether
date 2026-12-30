import { countDone, marksText } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';
import { BubbleRow } from './Bubble.jsx';
import { Chevron } from './Chevron.jsx';
import { TopicList } from './TopicList.jsx';

// One step of the study path. It opens in place, so topics can be marked without leaving the page.
export function StepCard({ step, number, shown, isOpen, onToggle, isNext }) {
  const { stream, me } = useStudy();
  const count = countDone(step.topics, me.done);
  const isComplete = count === step.topics.length;
  const bodyId = `topics-${step.id}`;

  return (
    <li className={`step-card ${isOpen ? 'is-open' : ''} ${isComplete ? 'is-complete' : ''}`} id={`step-${step.id}`}>
      <h3>
        <button type="button" className="step-card__head" aria-expanded={isOpen} aria-controls={bodyId} onClick={onToggle}>
          <span className="step-card__number"><span className="sr-only">Step </span>{number}</span>
          <span className="step-card__title">
            {step.name}
            {isNext && <span className="badge">Study now</span>}
          </span>
          <Chevron isOpen={isOpen} />
          <span className="step-card__marks">{marksText(stream, step)}</span>
          <span className="step-card__progress">
            <BubbleRow topics={step.topics} done={me.done} who="me" />
            <span className="step-card__count">{count}/{step.topics.length}<span className="sr-only"> topics done</span></span>
          </span>
        </button>
      </h3>
      {isOpen && (
        <div className="step-card__body" id={bodyId}>
          {step.why && <p className="why">{step.why}</p>}
          <TopicList step={step} shown={shown} />
        </div>
      )}
    </li>
  );
}

import { countDone } from '../context/progress.js';
import { BubbleRow } from './Bubble.jsx';

const NOTHING = new Set();

// The whole syllabus on one sheet: my circles on the left, my partner's on the right.
export function AnswerSheet({ steps, mine, partner }) {
  const describe = (step, name, done) => `${name}: ${countDone(step.topics, done)} of ${step.topics.length}`;
  return (
    <ol className="sheet">
      {steps.map((step, index) => (
        <li key={step.id} className="sheet__row">
          <BubbleRow topics={step.topics} done={mine} who="me" label={`${step.name}. ${describe(step, 'You', mine)}`} />
          <span className="sheet__number" aria-hidden="true">{index + 1}</span>
          <BubbleRow
            topics={step.topics}
            done={partner?.done ?? NOTHING}
            who={partner ? 'partner' : 'nobody'}
            label={partner ? describe(step, partner.name, partner.done) : undefined}
          />
        </li>
      ))}
    </ol>
  );
}

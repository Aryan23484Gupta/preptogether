import { Navigate, useParams } from 'react-router';
import { ButtonLink } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { Page } from '../components/Page.jsx';
import { TopicList } from '../components/TopicList.jsx';
import { countDone, marksText } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

export function StepPage() {
  const { stepId } = useParams();
  const { stream, me, partner } = useStudy();
  const index = stream.steps.findIndex((step) => step.id === stepId);
  if (index === -1) return <Navigate to="/path" replace />;

  const step = stream.steps[index];
  const before = stream.steps[index - 1];
  const after = stream.steps[index + 1];
  const total = step.topics.length;

  return (
    <Page
      key={step.id}
      title={step.name}
      lead={`Step ${index + 1} of ${stream.steps.length}. ${marksText(stream, step)}.`}
      back={{ to: '/path', label: 'Study path' }}
      className="page--narrow"
    >
      {step.why && <p className="why">{step.why}</p>}
      <Card className="card--marks">
        <div className="marks-head">
          <span className="me-text">You {countDone(step.topics, me.done)}/{total}</span>
          {partner && <span className="partner-text">{partner.name} {countDone(step.topics, partner.done)}/{total}</span>}
        </div>
        <TopicList step={step} />
      </Card>
      <p className="hint">Tap a topic when you finish it. Tap again to undo. The arrow shows what to study, and there you can mark a topic as difficult.</p>
      <nav className="step-nav" aria-label="Other steps">
        {before && <ButtonLink kind="quiet" to={`/path/${before.id}`}>Back: {before.name}</ButtonLink>}
        {after && <ButtonLink kind="quiet" to={`/path/${after.id}`}>Next: {after.name}</ButtonLink>}
      </nav>
    </Page>
  );
}

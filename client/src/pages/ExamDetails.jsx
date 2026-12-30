import { ButtonLink } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { Page } from '../components/Page.jsx';
import { paperName } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

export function ExamDetails() {
  const { exam, stream, partner } = useStudy();
  const { notice, facts, phases, rules } = stream.details;

  return (
    <Page title={exam.name} lead={`${stream.name} stream`} className="page--exam">
      <p className="warning">{notice}</p>
      <dl className="facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      {phases.map((phase) => (
        <Card key={phase.name} title={phase.name} aside={<span className="phase-role">{phase.role}</span>}>
          {phase.papers.length > 0 && (
            <ul className="papers">
              {phase.papers.map((id) => stream.papers.find((paper) => paper.id === id)).map((paper) => (
                <li key={paper.id}>
                  <h3>{paper.name}</h3>
                  <p>{paper.subjects}</p>
                  <ul className="paper-facts">
                    <li><strong>{paper.marks}</strong> marks</li>
                    <li><strong>{paper.minutes}</strong> minutes</li>
                    <li>pass <strong>{paper.passPercent}%</strong></li>
                  </ul>
                  <ButtonLink kind="link" to={`/path?paper=${paper.id}`} aria-label={`Topics and marks of ${paperName(paper)}`}>
                    See topics and marks
                  </ButtonLink>
                </li>
              ))}
            </ul>
          )}
          <p>{phase.rule}</p>
        </Card>
      ))}
      {rules.map((rule) => <p key={rule} className="exam-rule">{rule}</p>)}
      {stream.guide && (
        <Card title="Where the syllabus and marks come from">
          <ul className="sources">{stream.guide.sources.map((source) => <li key={source}>{source}</li>)}</ul>
        </Card>
      )}
      {!partner && <div className="stop"><ButtonLink kind="quiet" to="/exams">Change exam</ButtonLink></div>}
    </Page>
  );
}

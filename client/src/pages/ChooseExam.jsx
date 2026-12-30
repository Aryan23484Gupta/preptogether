import { useNavigate } from 'react-router';
import { Bubble } from '../components/Bubble.jsx';
import { Card } from '../components/Card.jsx';
import { ErrorText } from '../components/ConfirmDialog.jsx';
import { Page } from '../components/Page.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { useStudy } from '../context/StudyContext.jsx';

export function ChooseExam() {
  const { exams, user, chooseExam } = useStudy();
  const navigate = useNavigate();
  const { submit, isBusy, error } = useSubmit(async (examId, streamId) => {
    await chooseExam(examId, streamId);
    navigate('/');
  });

  return (
    <Page title="Choose your exam" lead="You and your study partner prepare for the same exam and stream." className="page--narrow">
      <ErrorText>{error}</ErrorText>
      {exams.map((exam) => (
        <Card key={exam.id} title={exam.name} aside={exam.status === 'soon' && <Soon />} className={exam.status === 'soon' ? 'card--soon' : ''}>
          <p className="muted">{exam.about}</p>
          {exam.streams.length > 0 && (
            <ul className="choices">
              {exam.streams.map((stream) => {
                const isMine = user.examId === exam.id && user.streamId === stream.id;
                const isOpen = exam.status === 'open' && stream.status === 'open';
                return (
                  <li key={stream.id}>
                    {isOpen ? (
                      <button type="button" className="choice" aria-pressed={isMine} disabled={isBusy} onClick={() => submit(exam.id, stream.id)}>
                        <Bubble size="medium" isFilled={isMine} />
                        <span className="choice__name">{stream.name}</span>
                        <span className="choice__go">{isMine ? 'Your exam' : 'Start'}</span>
                      </button>
                    ) : (
                      <div className="choice choice--soon">
                        <Bubble size="medium" who="nobody" />
                        <span className="choice__name">{stream.name}</span>
                        <Soon />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      ))}
    </Page>
  );
}

const Soon = () => <span className="soon">Coming later</span>;

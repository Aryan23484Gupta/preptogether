import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, ButtonLink } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { ErrorText } from '../components/ConfirmDialog.jsx';
import { Page } from '../components/Page.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { useStudy } from '../context/StudyContext.jsx';

export function Join() {
  const { code } = useParams();
  const { partner } = useStudy();
  const [isJoining, setIsJoining] = useState(false);

  if (partner && !isJoining) {
    return (
      <Page title="Join a friend" className="page--narrow">
        <Card title={`You already study with ${partner.name}`}>
          <p>You can have one study partner at a time. To join someone else, first stop studying together.</p>
          <ButtonLink to="/together">Open Together</ButtonLink>
        </Card>
      </Page>
    );
  }
  return code ? <ConfirmInvite key={code} code={code} setIsJoining={setIsJoining} /> : <EnterCode />;
}

function EnterCode() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);

  return (
    <Page title="Join a friend" lead="Enter the 6-digit code that your friend sent you." className="page--narrow">
      <form
        className="card form"
        onSubmit={(event) => {
          event.preventDefault();
          if (code.length === 6) navigate(`/join/${code}`);
          else setError('An invite code has 6 digits.');
        }}
      >
        <div className="field">
          <label htmlFor="code">Invite code</label>
          <input
            id="code"
            className="code-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
              setError(null);
            }}
          />
        </div>
        <ErrorText>{error}</ErrorText>
        <Button type="submit">See who invited me</Button>
      </form>
    </Page>
  );
}

function ConfirmInvite({ code, setIsJoining }) {
  const { exams, getInvite, joinInvite } = useStudy();
  const navigate = useNavigate();
  const [invite, setInvite] = useState(null);
  const [lookError, setLookError] = useState(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let isOpen = true;
    setLookError(null);
    getInvite(code).then(
      (found) => isOpen && setInvite(found),
      (error) => isOpen && setLookError(error),
    );
    return () => {
      isOpen = false;
    };
  }, [code, getInvite, tries]);

  const { submit, isBusy, error } = useSubmit(async () => {
    setIsJoining(true);
    try {
      await joinInvite(code);
      navigate('/together', { replace: true });
    } catch (problem) {
      setIsJoining(false);
      throw problem;
    }
  });

  if (lookError) {
    return (
      <Page title="Join a friend" className="page--narrow">
        <Card title={lookError.isNetwork ? 'No connection' : 'This invite cannot be opened'}>
          <ErrorText>{lookError.message}</ErrorText>
          <div className="actions">
            {lookError.isNetwork && <Button onClick={() => setTries(tries + 1)}>Try again</Button>}
            <ButtonLink kind={lookError.isNetwork ? 'quiet' : 'main'} to="/join">Enter another code</ButtonLink>
            <ButtonLink kind="quiet" to="/">Go to Today</ButtonLink>
          </div>
        </Card>
      </Page>
    );
  }
  if (!invite) return <p className="loading" role="status">Looking for this invite…</p>;

  const exam = exams.find((e) => e.id === invite.examId);
  const stream = exam?.streams.find((s) => s.id === invite.streamId);
  return (
    <Page title={`${invite.name} invited you`} className="page--narrow">
      <Card title="Study together?">
        <p>You will both prepare for <strong>{exam?.name}, {stream?.name}</strong>.</p>
        <p>You will see each other’s name, finished topics and study days. Nothing else is shared. You can stop at any time.</p>
        <ErrorText>{error}</ErrorText>
        <div className="actions">
          <Button onClick={submit} isBusy={isBusy}>Study with {invite.name}</Button>
          <ButtonLink kind="quiet" to="/">Not now</ButtonLink>
        </div>
      </Card>
    </Page>
  );
}

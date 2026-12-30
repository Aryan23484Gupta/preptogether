import { useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { Button, ButtonLink } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { ErrorText } from '../components/ConfirmDialog.jsx';
import { Page } from '../components/Page.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { SITE_NAME } from '../../site.config.js';
import { formatDay, toDay } from '../context/days.js';
import { useStudy } from '../context/StudyContext.jsx';

export function Invite() {
  const { invite, partner, exam, createInvite } = useStudy();
  const { submit, isBusy, error } = useSubmit(createInvite);

  // The friend joined while this page was open, or there already is a partner.
  if (partner) return <Navigate to="/together" replace />;

  return (
    <Page title="Invite a friend" lead="Your friend will see your name, the topics you finish and the days you study. Nothing else." className="page--narrow">
      {invite ? (
        <Card title="Your invite code">
          <p className="code" aria-label={invite.code.split('').join(' ')}>
            {[...invite.code].map((digit, i) => <span key={i} aria-hidden="true">{digit}</span>)}
          </p>
          <ShareLink code={invite.code} examName={exam.name} />
          <p className="hint">
            It works for one friend, until {formatDay(toDay(new Date(invite.expiresAt)))}. This page opens your shared
            progress as soon as your friend joins.
          </p>
          <ErrorText>{error}</ErrorText>
          <Button kind="link" onClick={submit} isBusy={isBusy}>Make a new code (this one stops working)</Button>
        </Card>
      ) : (
        <Card title="Make a code and send it">
          <p>You get a 6-digit code and a link. It works once and stays open for 7 days.</p>
          <ErrorText>{error}</ErrorText>
          <Button onClick={submit} isBusy={isBusy}>Make my invite code</Button>
        </Card>
      )}
      <p className="switch-form">Did a friend send you a code? <ButtonLink kind="link" to="/join">Enter it here</ButtonLink></p>
    </Page>
  );
}

function ShareLink({ code, examName }) {
  const { tell } = useStudy();
  const field = useRef(null);
  const [isCopied, setIsCopied] = useState(false);
  const link = `${window.location.origin}/join/${code}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setIsCopied(true);
    } catch {
      // Some browsers block copying. The link is selected, so the student can copy it by hand.
      field.current.select();
      tell('Your browser did not let us copy. The link is selected, so you can copy it yourself.');
    }
  };

  const share = () =>
    navigator
      .share({ title: SITE_NAME, text: `Let us prepare for ${examName} together. My invite code is ${code}.`, url: link })
      .catch(() => {}); // the student closed the share window

  return (
    <div className="share">
      <label htmlFor="invite-link">Link to share</label>
      <input id="invite-link" ref={field} readOnly value={link} onFocus={(event) => event.target.select()} />
      <div className="actions">
        {navigator.share && <Button onClick={share}>Share</Button>}
        <Button kind={navigator.share ? 'quiet' : 'main'} onClick={copy}>{isCopied ? 'Link copied' : 'Copy link'}</Button>
      </div>
    </div>
  );
}

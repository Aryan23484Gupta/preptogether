import { useLocation } from 'react-router';
import { Bubble } from '../components/Bubble.jsx';
import { ButtonLink } from '../components/Button.jsx';
import { Page } from '../components/Page.jsx';
import { useStudy } from '../context/StudyContext.jsx';

// The first page for everyone who is not logged in.
export function Welcome() {
  const { hasAccount } = useStudy();
  const { search } = useLocation(); // keeps the invite
  const hasInvite = search.includes('next=');

  return (
    <Page
      title={hasInvite ? 'Your friend invited you' : 'Prepare for your exam together'}
      lead={
        hasInvite
          ? 'Log in or register first. Then you will see the invite and can study together.'
          : 'Study the full syllabus in the right order. You and a friend see each other’s progress.'
      }
      className="page--welcome"
    >
      <div className="welcome__actions">
        <ButtonLink kind={hasAccount ? 'main' : 'quiet'} to={{ pathname: '/signin', search }}>Log in</ButtonLink>
        <ButtonLink kind={hasAccount ? 'quiet' : 'main'} to={{ pathname: '/signup', search }}>Register</ButtonLink>
      </div>
      <SampleSheet />
    </Page>
  );
}

const ROWS = [[8, 6], [7, 7], [5, 3], [2, 4], [0, 1], [0, 0]];

// A small answer sheet of two students. It fills once, circle by circle.
function SampleSheet() {
  return (
    <div className="welcome__sheet" aria-hidden="true">
      <div className="welcome__names"><span className="me-text">You</span><span className="partner-text">Your friend</span></div>
      {ROWS.map(([mine, theirs], row) => (
        <div key={row} className="welcome__row">
          {['me', 'partner'].map((who, side) => (
            <span key={who} className="bubble-row">
              {Array.from({ length: 8 }, (_, index) => (
                <span key={index} className="welcome__bubble" style={{ '--wait': `${300 + (row * 8 + index) * 45 + side * 120}ms` }}>
                  <Bubble who={who} size="medium" />
                  {index < (side ? theirs : mine) && <Bubble who={who} size="medium" isFilled />}
                </span>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

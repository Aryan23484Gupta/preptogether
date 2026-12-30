import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useStudy } from '../context/StudyContext.jsx';
import { Button } from './Button.jsx';
import { MenuIcon, menuItems } from './Menu.jsx';

const texts = {
  '/': 'Start here every day. The blue card shows the next topic. Study it, then press “Mark as done”. Your revision and daily practice are below it.',
  '/path': 'The full syllabus, from the first chapter to the last. Tap the circle of a topic when you finish it. The arrow shows what to study in it.',
  '/together': 'Invite a friend with a 6-digit code. Blue circles are yours. Orange circles are your friend’s.',
  '/exam': 'The papers, marks and passing rules of your exam. Read them once before you make a study plan.',
};

// Shows each tab to a new student, one after another. It can be skipped at any time.
export function Guide() {
  const { closeGuide } = useStudy();
  const navigate = useNavigate();
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  const item = menuItems[index];
  const isLast = index === menuItems.length - 1;

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  // The page behind the guide is always the tab that it talks about.
  useEffect(() => {
    navigate(item.to, { replace: true });
  }, [item.to, navigate]);

  const finish = () => {
    closeGuide();
    navigate('/', { replace: true });
  };

  return (
    <dialog
      ref={dialog}
      className="dialog guide"
      style={{ '--tab': index }}
      aria-labelledby="guide-title"
      aria-describedby="guide-text"
      onCancel={(event) => {
        event.preventDefault();
        finish();
      }}
    >
      <div className="guide__head">
        <span className="guide__icon"><MenuIcon item={item} /></span>
        <h2 id="guide-title" aria-live="polite">{item.label}</h2>
        <span className="muted">{index + 1} of {menuItems.length}</span>
      </div>
      <p id="guide-text" aria-live="polite">{texts[item.to]}</p>
      <div className="guide__actions">
        {!isLast && <Button kind="link" onClick={finish}>Skip the guide</Button>}
        {index > 0 && <Button kind="quiet" onClick={() => setIndex(index - 1)}>Back</Button>}
        <Button autoFocus onClick={() => (isLast ? finish() : setIndex(index + 1))}>{isLast ? 'Start studying' : 'Next'}</Button>
      </div>
    </dialog>
  );
}

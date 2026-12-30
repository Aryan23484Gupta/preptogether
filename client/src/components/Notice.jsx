import { useEffect } from 'react';
import { useStudy } from '../context/StudyContext.jsx';

const SHOWN_MS = 8000;

export function Notice() {
  const { notice, clearNotice } = useStudy();

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(clearNotice, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [notice, clearNotice]);

  return (
    <div className="notice-area" role="status" aria-live="polite">
      {notice && (
        <div key={notice.id} className={`notice notice--${notice.kind}`}>
          <p>{notice.text}</p>
          {notice.undo && (
            <button
              type="button"
              onClick={() => {
                notice.undo();
                clearNotice();
              }}
            >
              Undo
            </button>
          )}
          <button type="button" onClick={clearNotice}>Close</button>
        </div>
      )}
    </div>
  );
}

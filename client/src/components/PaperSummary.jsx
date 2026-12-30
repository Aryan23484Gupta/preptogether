import { countDone, paperName, percent } from '../context/progress.js';
import { useStudy } from '../context/StudyContext.jsx';

// The marks of one paper. A longer bar means more marks, and the blue part is what I finished.
export function PaperSummary({ paper, onPick }) {
  const { stream, me } = useStudy();
  const rows = stream.steps
    .map((step) => ({ step, marks: step.marks.find((mark) => mark.paper === paper.id)?.marks }))
    .filter((row) => row.marks)
    .sort((a, b) => b.marks - a.marks);
  const most = rows[0].marks;

  return (
    <section className="card paper-summary">
      <header>
        <h2>{paperName(paper)}: {paper.title}</h2>
        <p className="muted">{paper.counts}</p>
      </header>
      <ul className="paper-facts">
        <li><strong>{paper.marks}</strong> marks</li>
        <li><strong>{paper.minutes}</strong> minutes</li>
        <li>pass <strong>{paper.passPercent}%</strong></li>
      </ul>
      <ul className="weights" aria-label="Marks for each subject">
        {rows.map(({ step, marks }) => {
          const done = percent(countDone(step.topics, me.done), step.topics.length);
          return (
            <li key={step.id}>
              <button type="button" className="weight" onClick={() => onPick(step.id)}>
                <span className="weight__name">{step.name}</span>
                <span className="weight__marks">{marks} marks</span>
                <span className="weight__track" style={{ width: `${(marks / most) * 100}%` }} aria-hidden="true">
                  <span className="weight__done" style={{ width: `${done}%` }} />
                </span>
                <span className="weight__percent">{done}%<span className="sr-only"> finished</span></span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="hint">Bar length shows the marks. The blue part is what you finished. Tap a subject to open it.</p>
    </section>
  );
}

import { Bubble } from './Bubble.jsx';

// One line to tap: a large circle and a name.
export function MarkRow({ name, detail, isDone, onToggle }) {
  return (
    <li>
      <button type="button" className="mark-row" aria-pressed={isDone} onClick={onToggle}>
        <Bubble size="large" isFilled={isDone} />
        <span className="mark-row__name">
          {name}
          {detail && <small>{detail}</small>}
        </span>
      </button>
    </li>
  );
}

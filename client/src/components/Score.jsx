import { percent } from '../context/progress.js';

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

export function Score({ who, name, count, total }) {
  const value = percent(count, total);
  return (
    <div className={`score score--${who}`}>
      <span className="score__name">{name}</span>
      <span className="score__ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r={RADIUS} />
          {count > 0 && (
            <circle className="score__arc" cx="60" cy="60" r={RADIUS} strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - count / total)} />
          )}
        </svg>
        <span className="score__percent">{value}<small>%</small></span>
      </span>
      <span className="score__count">{count} of {total} topics</span>
    </div>
  );
}

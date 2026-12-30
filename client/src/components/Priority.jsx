const levels = { high: [3, 'High priority'], medium: [2, 'Medium priority'], low: [1, 'Low priority'] };

// Three small bars, so the level never depends on a colour.
export function Priority({ level }) {
  const [count, label] = levels[level];
  return (
    <span className={`priority priority--${level}`}>
      <span className="priority__bars" aria-hidden="true">
        {[1, 2, 3].map((n) => <i key={n} className={n <= count ? 'on' : ''} />)}
      </span>
      {label}
    </span>
  );
}

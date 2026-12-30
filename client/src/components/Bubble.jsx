// The OMR circle. Blue is always me, orange is always my partner, filled means done.

export function Bubble({ who = 'me', isFilled = false, size = 'small', children }) {
  return (
    <span className={`bubble bubble--${who} bubble--${size} ${isFilled ? 'is-filled' : ''}`} aria-hidden="true">
      {children}
    </span>
  );
}

// One circle for each topic of a step.
export function BubbleRow({ topics, done, who, label }) {
  return (
    <span className="bubble-row" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {topics.map((topic) => (
        <Bubble key={topic.id} who={who} isFilled={done.has(topic.id)} />
      ))}
    </span>
  );
}

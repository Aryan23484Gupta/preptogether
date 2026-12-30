// A row of choices where one is active. It scrolls sideways on a phone.
export function Tabs({ label, options, value, onChange, kind = 'tabs' }) {
  return (
    <div className={kind} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={(event) => {
            onChange(option.id);
            event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
          }}
        >
          {option.label}
          {option.detail && <small>{option.detail}</small>}
        </button>
      ))}
    </div>
  );
}

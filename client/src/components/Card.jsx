export function Card({ title, aside, className = '', children, ...rest }) {
  return (
    <section className={`card ${className}`} {...rest}>
      {title && (
        <header className="card__head">
          <h2>{title}</h2>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

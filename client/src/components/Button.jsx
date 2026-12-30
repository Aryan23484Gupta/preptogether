import { Link } from 'react-router';

const classes = (kind) => `button button--${kind}`;

export function Button({ kind = 'main', isBusy = false, children, ...rest }) {
  return (
    <button type="button" className={classes(kind)} aria-busy={isBusy || undefined} {...rest} disabled={isBusy || rest.disabled}>
      {children}
    </button>
  );
}

export function ButtonLink({ kind = 'main', ...rest }) {
  return <Link className={classes(kind)} {...rest} />;
}

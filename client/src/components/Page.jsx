import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { SITE_NAME } from '../../site.config.js';

let isFirstPage = true;

// The frame of every page. It names the browser tab and moves the keyboard to the new heading.
export function Page({ title, lead, back, className = '', children }) {
  const heading = useRef(null);

  useEffect(() => {
    if (!isFirstPage) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
    isFirstPage = false;
  }, []);

  useEffect(() => {
    document.title = `${title} · ${SITE_NAME}`;
  }, [title]);

  return (
    <div className={`page ${className}`}>
      <header className="page__head">
        {back && <Link className="back" to={back.to}><span aria-hidden="true">←</span> {back.label}</Link>}
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </header>
      {children}
    </div>
  );
}

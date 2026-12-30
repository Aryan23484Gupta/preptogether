import { Link } from 'react-router';
import { SITE_NAME } from '../../site.config.js';
import { useStudy } from '../context/StudyContext.jsx';
import { Menu } from './Menu.jsx';
import { Notice } from './Notice.jsx';

export function Layout({ children }) {
  const { status, user, stream, isOnline, signOut } = useStudy();
  const isSignedIn = status !== 'signed-out';

  return (
    <div className={`site ${stream ? 'has-menu' : ''}`}>
      <a className="skip-link" href="#content">Skip to the page</a>
      <header className="top-bar">
        <div className="top-bar__inner">
          <Link className="brand" to="/">
            <img src="/favicon.svg" alt="" width="34" height="34" />
            <span className="brand__name">{SITE_NAME}</span>
          </Link>
          {stream && <Menu />}
          {isSignedIn && (
            <div className="top-bar__account">
              <Link className="text-button account-link" to="/account">
                {user ? (
                  <>
                    <span className="account-link__letter" aria-hidden="true">{[...user.name][0].toUpperCase()}</span>
                    <span className="sr-only">Account: </span>
                    <span className="account-link__name" title={user.name}>{user.name}</span>
                  </>
                ) : 'Account'}
              </Link>
              <button type="button" className="text-button" onClick={signOut}>Sign out</button>
            </div>
          )}
        </div>
      </header>
      {isSignedIn && !isOnline && (
        <p className="offline" role="status">No connection to the server. Your taps cannot be saved now. Trying again…</p>
      )}
      <main id="content" tabIndex={-1}>{children}</main>
      <Notice />
    </div>
  );
}

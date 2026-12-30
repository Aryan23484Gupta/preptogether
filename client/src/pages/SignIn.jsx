import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Button } from '../components/Button.jsx';
import { ErrorText } from '../components/ConfirmDialog.jsx';
import { Field } from '../components/Field.jsx';
import { Page } from '../components/Page.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { useStudy } from '../context/StudyContext.jsx';

export function SignIn({ isNew = false }) {
  const { signUp, signIn } = useStudy();
  const { search } = useLocation(); // keeps the invite when changing between the two forms
  const hasInvite = search.includes('next=');
  const [showPassword, setShowPassword] = useState(false);

  const { submit, isBusy, error } = useSubmit((form) => {
    const { name, username, email, password } = Object.fromEntries(new FormData(form));
    return isNew ? signUp({ name, username, email, password }) : signIn({ username, password });
  });

  let lead = isNew
    ? 'Prepare for the same exam with a friend. Each topic you finish fills a circle, and you both see it.'
    : 'Your answer sheet is waiting.';
  if (hasInvite) {
    lead = isNew
      ? 'Your friend invited you to study together. Make an account first, then you will see the invite.'
      : 'Log in first, then you will see the invite from your friend.';
  }

  return (
    <Page title={isNew ? 'Create your account' : 'Log in'} lead={lead} back={{ to: { pathname: '/welcome', search }, label: 'Back' }} className="page--narrow">
      <form
        className="card form"
        onSubmit={(event) => {
          event.preventDefault();
          submit(event.currentTarget);
        }}
      >
        {isNew && (
          <Field label="Your name" hint="Your study partner will see this name.">
            {(props) => <input {...props} name="name" autoComplete="name" maxLength={40} required />}
          </Field>
        )}
        <Field label={isNew ? 'Username' : 'Username or email'} hint={isNew ? '3 to 20 English letters, numbers, dots or underscores.' : null}>
          {(props) => (
            <input {...props} name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
          )}
        </Field>
        {isNew && (
          <Field label="Email" hint="You can log in with it. Your study partner does not see it.">
            {(props) => <input {...props} name="email" type="email" autoComplete="email" maxLength={254} required />}
          </Field>
        )}
        <Field label="Password" hint={isNew ? 'At least 8 characters.' : null}>
          {(props) => (
            <input
              {...props}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={isNew ? 'new-password' : 'current-password'}
              minLength={isNew ? 8 : undefined}
              required
            />
          )}
        </Field>
        <label className="check">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
          Show password
        </label>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" isBusy={isBusy}>{isNew ? 'Register' : 'Log in'}</Button>
      </form>
      <p className="switch-form">
        {isNew ? 'Do you already have an account?' : 'Are you new here?'}{' '}
        <Link to={{ pathname: isNew ? '/signin' : '/signup', search }}>{isNew ? 'Log in' : 'Register'}</Link>
      </p>
    </Page>
  );
}

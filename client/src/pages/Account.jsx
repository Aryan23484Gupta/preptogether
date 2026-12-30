import { useRef, useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { ConfirmDialog, ErrorText } from '../components/ConfirmDialog.jsx';
import { Field } from '../components/Field.jsx';
import { Page } from '../components/Page.jsx';
import { useSubmit } from '../components/useSubmit.js';
import { useStudy } from '../context/StudyContext.jsx';

export function Account() {
  const { user, stream, openGuide } = useStudy();
  return (
    <Page title="Account" className="page--narrow">
      <Card>
        <dl className="account">
          <div><dt>Name</dt><dd>{user.name}</dd></div>
          <div><dt>Username</dt><dd>{user.username}</dd></div>
          <div><dt>Email</dt><dd>{user.email ?? 'Not added yet'}</dd></div>
        </dl>
        {stream && <Button kind="quiet" onClick={openGuide}>Show the guide again</Button>}
      </Card>
      <EmailForm />
      <PasswordForm />
      <DeleteAccount />
    </Page>
  );
}

const valuesOf = (form) => Object.fromEntries(new FormData(form));

// Empties its fields after the change is saved.
function AccountForm({ title, lead, action, saveLabel, children }) {
  const form = useRef(null);
  const { submit, isBusy, error } = useSubmit(async () => {
    await action(valuesOf(form.current));
    form.current?.reset();
  });
  return (
    <form
      ref={form}
      className="card form"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <h2>{title}</h2>
      <p className="muted">{lead}</p>
      {children}
      <ErrorText>{error}</ErrorText>
      <Button type="submit" isBusy={isBusy}>{saveLabel}</Button>
    </form>
  );
}

function OldPassword({ label }) {
  return (
    <Field label={label}>
      {(props) => <input {...props} name="password" type="password" autoComplete="current-password" required />}
    </Field>
  );
}

function EmailForm() {
  const { user, changeEmail } = useStudy();
  return (
    <AccountForm
      title={user.email ? 'Change your email' : 'Add your email'}
      lead="You can log in with your username or your email. Your study partner does not see your email."
      action={({ email, password }) => changeEmail(email, password)}
      saveLabel="Save email"
    >
      <Field label={user.email ? 'New email' : 'Email'}>
        {(props) => <input {...props} name="email" type="email" autoComplete="email" maxLength={254} required />}
      </Field>
      <OldPassword label="Your password" />
    </AccountForm>
  );
}

function PasswordForm() {
  const { changePassword } = useStudy();
  const [isShown, setIsShown] = useState(false);
  return (
    <AccountForm
      title="Change your password"
      lead="You stay logged in here. Your other devices are logged out."
      action={async ({ password, newPassword }) => {
        await changePassword(password, newPassword);
        setIsShown(false);
      }}
      saveLabel="Save password"
    >
      <OldPassword label="Old password" />
      <Field label="New password" hint="At least 8 characters.">
        {(props) => (
          <input {...props} name="newPassword" type={isShown ? 'text' : 'password'} autoComplete="new-password" minLength={8} required />
        )}
      </Field>
      <label className="check">
        <input type="checkbox" checked={isShown} onChange={(event) => setIsShown(event.target.checked)} />
        Show new password
      </label>
    </AccountForm>
  );
}

function DeleteAccount() {
  const { partner, deleteAccount } = useStudy();
  const [isAsking, setIsAsking] = useState(false);
  const { submit, isBusy, error } = useSubmit((form) => deleteAccount(valuesOf(form).password));

  return (
    <Card title="Delete your account">
      <p className="muted">This removes your account and all your progress. You cannot get them back.</p>
      <div className="actions">
        <Button kind="quiet" onClick={() => setIsAsking(true)}>Delete account</Button>
      </div>
      {isAsking && (
        <ConfirmDialog
          title="Delete your account?"
          confirmLabel="Yes, delete"
          cancelLabel="Keep my account"
          isBusy={isBusy}
          error={error}
          onConfirm={submit}
          onCancel={() => setIsAsking(false)}
        >
          <p>
            Your account and all your progress will be deleted for good.
            {partner && ` You will stop studying with ${partner.name}, who keeps their own progress.`}
          </p>
          <OldPassword label="Your password" />
        </ConfirmDialog>
      )}
    </Card>
  );
}
